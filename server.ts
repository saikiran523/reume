import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry header as required
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Local High-Fidelity Algorithmic Parser as a robust fallback if the API is offline
function localMatchFallback(jobTitle: string, company: string, description: string, profile: any) {
  const lowercaseDesc = (description || "").toLowerCase();
  const lowercaseTitle = (jobTitle || "").toLowerCase();
  
  const candidateSkills = (profile.skills || []).map((s: string) => s.toLowerCase());
  
  const allKnownTech = [
    { name: "Java", keywords: ["java"] },
    { name: "Spring Boot", keywords: ["spring boot", "springboot", "spring-boot"] },
    { name: "Spring Security", keywords: ["spring security", "springsecurity"] },
    { name: "Spring Data JPA", keywords: ["jpa", "hibernate", "spring data"] },
    { name: "REST APIs", keywords: ["rest api", "restful", "apis", "api"] },
    { name: "Microservices", keywords: ["microservices", "microservice", "distributed system"] },
    { name: "Apache Kafka", keywords: ["kafka", "apache kafka"] },
    { name: "Redis", keywords: ["redis", "caching"] },
    { name: "MySQL", keywords: ["mysql"] },
    { name: "Docker", keywords: ["docker", "container"] },
    { name: "Kubernetes", keywords: ["kubernetes", "k8s"] },
    { name: "AWS", keywords: ["aws", "amazon web", "cloud"] },
    { name: "Git", keywords: ["git", "github"] },
    { name: "Maven", keywords: ["maven"] },
    { name: "JUnit", keywords: ["junit"] },
    { name: "Mockito", keywords: ["mockito"] },
    { name: "Node.js", keywords: ["node.js", "nodejs", "javascript"] },
    { name: "TypeScript", keywords: ["typescript", "ts"] },
    { name: "Go / Golang", keywords: ["go", "golang"] },
    { name: "Python", keywords: ["python", "django", "fastapi"] },
    { name: "PostgreSQL", keywords: ["postgresql", "postgres"] },
    { name: "NoSQL", keywords: ["mongodb", "nosql", "dynamodb"] },
    { name: "GraphQL", keywords: ["graphql"] },
    { name: "React", keywords: ["react", "reactjs", "frontend"] }
  ];

  const requiredTechFound: string[] = [];
  const missingSkills: string[] = [];
  
  for (const tech of allKnownTech) {
    const isMentioned = tech.keywords.some(keyword => lowercaseDesc.includes(keyword));
    if (isMentioned) {
      const candidateHasIt = candidateSkills.some((s: string) => 
        s.includes(tech.name.toLowerCase()) || 
        tech.keywords.some(keyword => s.includes(keyword))
      );
      
      if (candidateHasIt) {
        requiredTechFound.push(tech.name);
      } else {
        missingSkills.push(tech.name);
      }
    }
  }

  // Calculate alignment score
  let baseScore = 60;
  
  const isJavaRelated = lowercaseTitle.includes("java") || lowercaseDesc.includes("java") || lowercaseTitle.includes("spring");
  if (isJavaRelated) {
    baseScore += 15;
  } else {
    baseScore -= 20; // Major penalty for non-Java jobs
  }
  
  const preferredRoles = (profile.preferredRoles || []).map((r: string) => r.toLowerCase());
  const roleMatch = preferredRoles.some((role: string) => lowercaseTitle.includes(role));
  if (roleMatch) {
    baseScore += 10;
  }
  
  if (requiredTechFound.length > 0) {
    baseScore += Math.min(25, requiredTechFound.length * 4);
  }
  
  if (missingSkills.length > 0) {
    baseScore -= Math.min(25, missingSkills.length * 5);
  }

  // Check locations
  const preferredLocations = (profile.preferredLocations || []).map((l: string) => l.toLowerCase());
  const locationMatch = preferredLocations.some((loc: string) => lowercaseDesc.includes(loc) || lowercaseTitle.includes(loc));
  if (locationMatch) {
    baseScore += 5;
  } else {
    // Check if remote is mentioned
    if (lowercaseDesc.includes("remote") || lowercaseTitle.includes("remote")) {
      baseScore += 5;
    } else {
      baseScore -= 5;
    }
  }

  const fit_score = Math.max(0, Math.min(100, Math.round(baseScore)));
  const should_apply = fit_score >= 70;

  let reason = "";
  if (fit_score >= 85) {
    reason = `Rowthu Saikiran shows exemplary matching for the ${jobTitle} role at ${company}. The job stack heavily features his core strengths like ${requiredTechFound.slice(0, 3).join(", ") || "Java backend structures"}. Excellent matching experience criteria (3 years Java/Spring Boot) and highly aligned with his preferred location.`;
  } else if (fit_score >= 70) {
    reason = `Good potential match for the position at ${company}. Solid coverage of Java Backend essentials, specifically incorporating ${requiredTechFound.slice(0, 2).join(" & ") || "essential developer skills"}. Some minor skill gaps exist, such as ${missingSkills.slice(0, 2).join(", ") || "specialized advanced tools"}, but they are easily learnable on the job.`;
  } else {
    reason = `Weak structural alignment found for the ${jobTitle} role at ${company}. There is a high technical gap, missing crucial skills like ${missingSkills.slice(0, 3).join(", ") || "essential Java specifications"}, or the role centers around non-matching platforms (e.g. Node/Go/Python instead of Spring Boot).`;
  }

  return {
    fit_score,
    reason,
    missing_skills: missingSkills,
    should_apply,
    isFallback: true
  };
}

// API Routes
app.post("/api/match-job", async (req, res) => {
  const { jobTitle, company, description, profile } = req.body;

  if (!description || !profile) {
    return res.status(400).json({ error: "Job description and candidate profile are required." });
  }

  const candidateProfileStr = `
Name: ${profile.name || "Rowthu Saikiran"}
Experience: ${profile.experience || "3 years of Java Backend Development"}
Skills: ${(profile.skills || []).join(", ")}
Preferred Roles: ${(profile.preferredRoles || []).join(", ")}
Preferred Locations: ${(profile.preferredLocations || []).join(", ")}
Expected Salary: ${profile.expectedSalary || "RM 7,000+"}
`;

  const prompt = `
You are the AI Engine inside an n8n automation workflow.
Your task is to analyze the following job post against the Candidate Profile and return a structured assessment.

Candidate Profile:
${candidateProfileStr}

Job Details:
- Title: ${jobTitle || "Unknown Title"}
- Company: ${company || "Unknown Company"}
- Description: 
${description}

Analyze carefully:
1. Compare the required technical skills with the candidate's skills.
2. Consider preferred roles and locations (Malaysia, Singapore, or Remote).
3. Evaluate the fit based on 3 years of experience in Java Backend Development.
4. Calculate a Fit Score from 0 to 100.
5. Provide a clear, professional reason (2-3 sentences) detailing the matching points and why the score was given.
6. Identify key required skills in the job description that the candidate is missing.
7. Recommend should_apply: true if the Fit Score is 70 or higher, and false otherwise.
`;

  // Fallback chain of Gemini models to execute
  const modelsToTry = [
    "gemini-3.5-flash",
    "gemini-2.5-flash"
  ];

  if (ai) {
    for (const model of modelsToTry) {
      try {
        console.log(`Attempting job matching with model: ${model}`);
        const response = await ai.models.generateContent({
          model: model,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                fit_score: {
                  type: Type.INTEGER,
                  description: "A fit score from 0 to 100 comparing the candidate profile to the job."
                },
                reason: {
                  type: Type.STRING,
                  description: "Explanation of why the job matches or doesn't, summarizing core advantages and gaps."
                },
                missing_skills: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "List of key technologies or requirements mentioned in the job description that are missing from the candidate's profile."
                },
                should_apply: {
                  type: Type.BOOLEAN,
                  description: "Whether the candidate should apply (true if fit_score >= 70)."
                }
              },
              required: ["fit_score", "reason", "missing_skills", "should_apply"]
            }
          }
        });

        const resultText = response.text;
        if (resultText) {
          const parsedResult = JSON.parse(resultText.trim());
          console.log(`Successfully completed analysis with model: ${model}`);
          return res.json({
            ...parsedResult,
            isFallback: false,
            modelUsed: model
          });
        }
      } catch (err: any) {
        console.warn(`Model ${model} failed:`, err.message || err);
        // Continue to next model in chain
      }
    }
  }

  // If we reach here, either AI was not configured or all models failed (e.g. 503 Service Unavailable)
  console.log("Both primary and backup models failed or are unavailable. Invoking local semantic matching engine...");
  try {
    const localResult = localMatchFallback(jobTitle, company, description, profile);
    return res.json(localResult);
  } catch (err: any) {
    console.error("Local matching failed as well:", err);
    return res.status(500).json({
      error: "All matching models failed and local fallback parser encountered an issue: " + (err.message || err)
    });
  }
});

// Serve frontend assets
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

start();
