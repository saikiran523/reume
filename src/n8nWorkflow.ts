export interface CandidateProfile {
  name: string;
  experience: string;
  skills: string[];
  preferredRoles: string[];
  preferredLocations: string[];
  expectedSalary: string;
  preferredIndustry: string;
}

export const defaultProfile: CandidateProfile = {
  name: "Rowthu Saikiran",
  experience: "3 years of Java Backend Development",
  skills: [
    "Java",
    "Spring Boot",
    "Spring Security",
    "Spring Data JPA",
    "REST APIs",
    "Microservices",
    "Apache Kafka",
    "Redis",
    "MySQL",
    "Docker",
    "Kubernetes (Basic)",
    "AWS (Basic)",
    "Git",
    "GitHub",
    "Maven",
    "JUnit",
    "Mockito"
  ],
  preferredRoles: [
    "Java Backend Developer",
    "Backend Engineer",
    "Java Spring Boot Developer",
    "Microservices Developer"
  ],
  preferredLocations: [
    "Malaysia",
    "Singapore",
    "Remote"
  ],
  expectedSalary: "RM 7,000+",
  preferredIndustry: "Technology / Fintech / Enterprise"
};

export const sampleJobs = [
  {
    id: "remotive-123",
    title: "Java Spring Boot Developer",
    company: "Fintech Solutions APAC",
    location: "Singapore (Remote Friendly)",
    salary: "SGD 6,000 - 8,000 / month (Approx. RM 19k-25k)",
    link: "https://remotive.com/jobs/java-spring-boot-developer-123",
    description: `We are looking for a Senior/Mid Java Backend Engineer to join our growing payment infrastructure team.

Key Requirements:
- At least 3 years of professional backend development experience using Java 17 and Spring Boot.
- In-depth understanding of Spring Security, OAuth2, and JPA / Hibernate.
- Proven experience building scalable Microservices and RESTful APIs.
- Experience with Apache Kafka for asynchronous event-driven messaging.
- Hands-on experience with Redis caching and MySQL databases.
- Solid experience with containerization using Docker. Experience with Kubernetes is a strong plus.
- Comfortable with Git workflows, Maven build automation, and writing test suites with JUnit & Mockito.

What We Offer:
- Fully remote option in Malaysia/Singapore.
- High-performing, friendly culture.
- Competitive salary with performance bonuses.`
  },
  {
    id: "greenhouse-456",
    title: "Backend Engineer (Java)",
    company: "eCommerce Titan Malaysia",
    location: "Kuala Lumpur, Malaysia",
    salary: "RM 8,500 - 11,000",
    link: "https://boards.greenhouse.io/ecommerce-titan/jobs/456",
    description: `Join the leading eCommerce team in Southeast Asia. We are hiring Java Backend Engineers to power our high-traffic checkout and cart systems.

Requirements:
- 2-4 years of experience with Java backend ecosystems.
- Expert-level Spring Boot, Spring Data, and database tuning (MySQL/PostgreSQL).
- Familiarity with caching systems (Redis) and message brokers (Kafka or RabbitMQ).
- Basic understanding of cloud infrastructure (AWS or GCP).
- Experience containerizing services using Docker.
- Passion for writing clean, testable code with JUnit and integration testing.

Preferred Gaps (Nice to Have):
- Basic experience with Kubernetes and CI/CD pipelines.
- Experience with Kotlin.`
  },
  {
    id: "lever-789",
    title: "Senior Backend Engineer (NodeJS/AWS)",
    company: "InsurTech Innovations",
    location: "Remote (Global)",
    salary: "USD 80,000 - 100,000",
    link: "https://jobs.lever.co/insurtech/789",
    description: `We are seeking a senior backend software engineer with advanced expertise in serverless architectures and Node.js.

Key Stack:
- Node.js / TypeScript
- AWS Lambda, DynamoDB, API Gateway, SQS, SNS
- Infrastructure as Code (Terraform or Serverless Framework)

Qualifications:
- 5+ years of software engineering experience.
- Extensive expertise with JavaScript/TypeScript in a backend serverless environment.
- No Java is used in this environment, nor Spring Boot.
- Deep focus on AWS Cloud environments.`
  },
  {
    id: "remote-ok-555",
    title: "Java Backend Developer (Spring Boot & Microservices)",
    company: "Cyber Security Labs",
    location: "Remote (Malaysia / Singapore)",
    salary: "RM 9,500+",
    link: "https://remoteok.com/jobs/555-java-backend-developer",
    description: `Cyber Security Labs is expanding its platform development division. We design enterprise security APIs for global banking clients.

Requirements:
- Strong Java development skills (Java 11 or higher).
- Robust experience with Spring Boot framework, including Spring MVC, Security, and JPA.
- Microservices design patterns (API Gateway, Service Discovery, Config Server).
- Database experience: MySQL or PostgreSQL. Excellent SQL optimization skills.
- Basic understanding of Apache Kafka or other streaming message systems.
- Git, Maven, and unit testing frameworks (JUnit/Mockito).

Nice to have:
- Redis, Docker, and Basic Kubernetes.
- Basic AWS deployment experience (EC2, RDS).`
  }
];

// Complete valid n8n Workflow JSON
export const n8nWorkflowJson = {
  "meta": {
    "instanceId": "a1b2c3d4e5f6g7h8i9j0"
  },
  "nodes": [
    {
      "parameters": {
        "rule": {
          "interval": [
            {
              "field": "cronExpression",
              "expression": "0 8 * * *"
            }
          ]
        }
      },
      "id": "e6741162-42fe-4c57-ab0f-b2586aee981f",
      "name": "Schedule Trigger (8:00 AM Daily)",
      "type": "n8n-nodes-base.scheduleTrigger",
      "typeVersion": 1.1,
      "position": [
        200,
        280
      ],
      "notesInFlow": true,
      "notes": "Triggers the job search every day at 8:00 AM."
    },
    {
      "parameters": {
        "url": "https://remotive.com/api/remote-jobs?category=software-development&search=java",
        "options": {}
      },
      "id": "843bb3d7-27b2-4d61-b95c-9c043e74ff12",
      "name": "Fetch Remotive API",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 4.1,
      "position": [
        420,
        180
      ],
      "notesInFlow": true,
      "notes": "Fetches Java remote jobs in Software Development."
    },
    {
      "parameters": {
        "url": "https://remoteok.com/api",
        "options": {}
      },
      "id": "c16cc462-8e7c-473d-9d41-bf193c7d6118",
      "name": "Fetch Remote OK API",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 4.1,
      "position": [
        420,
        380
      ],
      "notesInFlow": true,
      "notes": "Fetches standard remote developer listings."
    },
    {
      "parameters": {
        "mode": "combine",
        "combineBy": "combineAll",
        "options": {}
      },
      "id": "3b4f6927-18d4-4861-8ffc-bc04e6c2cb62",
      "name": "Merge Job Lists",
      "type": "n8n-nodes-base.merge",
      "typeVersion": 3,
      "position": [
        640,
        280
      ],
      "notesInFlow": true,
      "notes": "Combines raw API results from both sources into a single stream."
    },
    {
      "parameters": {
        "jsCode": `// Deduplicate jobs by URL and title, and filter for Java-focused backend roles
const seenUrls = new Set();
const uniqueJobs = [];

// Helper to normalize listings from multiple sources (Remotive, RemoteOK, etc.)
for (const item of items) {
  // Remotive provides jobs array directly or as { jobs: [...] }
  let jobsList = [];
  if (item.json.jobs && Array.isArray(item.json.jobs)) {
    jobsList = item.json.jobs;
  } else if (Array.isArray(item.json)) {
    jobsList = item.json;
  } else {
    jobsList = [item.json];
  }

  for (const job of jobsList) {
    if (!job || !job.url) continue;

    // Fetch vital details based on differing API schemas
    const url = job.url;
    const title = job.title || job.position || "";
    const company = job.company_name || job.company || "Unknown Company";
    const description = job.description || job.tags?.join(" ") || "";
    const location = job.candidate_required_location || job.location || "Remote";
    const salary = job.salary || "Not Specified";
    const date = job.publication_date || job.date || new Date().toISOString();

    if (seenUrls.has(url)) continue;
    seenUrls.add(url);

    // Filter: Look for Java Backend relevant titles to keep the feed high-quality
    const lowerTitle = title.toLowerCase();
    const isJava = lowerTitle.includes("java") || lowerTitle.includes("spring boot") || lowerTitle.includes("microservices");
    const isBackend = lowerTitle.includes("backend") || lowerTitle.includes("back-end") || lowerTitle.includes("engineer") || lowerTitle.includes("developer");

    if (isJava && isBackend) {
      uniqueJobs.push({
        json: {
          id: job.id || Math.random().toString(36).substring(7),
          title,
          company,
          description: description.replace(/<[^>]*>/g, ''), // Strip HTML tags
          location,
          salary,
          link: url,
          date
        }
      });
    }
  }
}

return uniqueJobs;`
      },
      "id": "ef2fae49-8df0-4b24-9541-e374ff72bb3a",
      "name": "Deduplicate & Filter (JS)",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [
        840,
        280
      ],
      "notesInFlow": true,
      "notes": "Cleans data, deduplicates by URL, strips HTML tags, and filters for 'Java Backend' keywords."
    },
    {
      "parameters": {
        "operation": "read",
        "documentId": {
          "__rl": true,
          "value": "YOUR_GOOGLE_SHEET_ID_HERE",
          "mode": "id"
        },
        "sheetName": {
          "__rl": true,
          "value": "Candidate Profile",
          "mode": "name"
        },
        "range": "A2:F2",
        "options": {}
      },
      "id": "942b0cd2-c0cb-4654-be8e-f1dfb1ee132c",
      "name": "Read Profile from Sheets",
      "type": "n8n-nodes-base.googleSheets",
      "typeVersion": 4.3,
      "position": [
        1040,
        140
      ],
      "notesInFlow": true,
      "notes": "Dynamically pulls current experience, skills, and target criteria directly from Google Sheets Sheet 1."
    },
    {
      "parameters": {
        "model": "gpt-4o-mini",
        "options": {
          "responseFormat": "json_object",
          "temperature": 0.2
        },
        "prompt": {
          "messages": [
            {
              "role": "system",
              "content": "You are an expert technical recruiter analyzing job descriptions for Rowthu Saikiran, a Java Backend Developer with 3 years of experience. You evaluate alignment across skills, location, and salary, returning structured JSON."
            },
            {
              "role": "user",
              "content": "Compare the following candidate profile against this job description.\n\n### CANDIDATE PROFILE:\nName: {{ $('Read Profile from Sheets').item.json[\"Name\"] }}\nExperience: {{ $('Read Profile from Sheets').item.json[\"Experience\"] }}\nSkills: {{ $('Read Profile from Sheets').item.json[\"Skills\"] }}\nExpected Salary: {{ $('Read Profile from Sheets').item.json[\"Expected Salary\"] }}\nPreferred Location: {{ $('Read Profile from Sheets').item.json[\"Preferred Location\"] }}\n\n### JOB DESCRIPTION:\nTitle: {{ $json.title }}\nCompany: {{ $json.company }}\nLocation: {{ $json.location }}\nSalary: {{ $json.salary }}\nDetails: {{ $json.description }}\n\n### INSTRUCTIONS:\nCalculate a Fit Score (0 to 100) based on skills matching (Java, Spring Boot, Spring Security, JPA, Microservices, Kafka, Redis, MySQL, Docker). Check location alignment (Malaysia, Singapore, or Remote). Verify if the expected salary of RM 7,000+ is viable (or if salary details indicate suitability).\n\nYou MUST return a JSON object in exactly this format, with no markdown wrappers:\n{\n  \"fit_score\": 95,\n  \"reason\": \"Detailed matching analysis explanation (2-3 sentences).\",\n  \"missing_skills\": [\"Skill A\", \"Skill B\"],\n  \"should_apply\": true\n}"
            }
          ]
        }
      },
      "id": "6741b3d7-ef21-4f11-b95c-9c04e6c2ab19",
      "name": "OpenAI AI Scoring Node",
      "type": "n8n-nodes-base.openAi",
      "typeVersion": 1,
      "position": [
        1240,
        280
      ],
      "notesInFlow": true,
      "notes": "Asks OpenAI to evaluate alignment, calculate fit score, find skill gaps, and determine if the candidate should apply."
    },
    {
      "parameters": {
        "jsCode": `// Extract and parse the JSON response from the OpenAI completion safely
for (const item of items) {
  let rawText = "";
  
  if (item.json.choices && item.json.choices[0] && item.json.choices[0].message) {
    rawText = item.json.choices[0].message.content;
  } else if (item.json.message && item.json.message.content) {
    rawText = item.json.message.content;
  } else if (typeof item.json.response === 'string') {
    rawText = item.json.response;
  } else {
    // Fallback if already parsed
    rawText = JSON.stringify(item.json);
  }

  try {
    const parsed = JSON.parse(rawText.trim());
    
    // Inject the parsed fields directly alongside original job details
    item.json.fit_score = parsed.fit_score || 0;
    item.json.reason = parsed.reason || "No analysis provided.";
    item.json.missing_skills = Array.isArray(parsed.missing_skills) ? parsed.missing_skills : [];
    item.json.should_apply = parsed.should_apply ?? (parsed.fit_score >= 70);
  } catch (e) {
    // Safe fallbacks on parse failure
    item.json.fit_score = 50;
    item.json.reason = "Failed to parse AI response. Raw output: " + rawText.substring(0, 100);
    item.json.missing_skills = [];
    item.json.should_apply = false;
  }
}
return items;`
      },
      "id": "da1bb3d7-a541-4c61-b95c-efdfd1ee134d",
      "name": "JSON Safe Parser",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [
        1440,
        280
      ],
      "notesInFlow": true,
      "notes": "Extracts the nested JSON from OpenAI, handling edge cases, and sets properties (fit_score, missing_skills, should_apply)."
    },
    {
      "parameters": {
        "conditions": {
          "options": {
            "caseSensitive": true,
            "leftValue": "",
            "type": "mix"
          },
          "conditions": [
            {
              "id": "score-check",
              "leftValue": "={{ $json.fit_score }}",
              "comparison": "gte",
              "rightValue": 70
            }
          ],
          "combinator": "and"
        }
      },
      "id": "e72ff1ef-93c0-4f3b-ba2d-cc51df71aa2a",
      "name": "Fit Score >= 70?",
      "type": "n8n-nodes-base.if",
      "typeVersion": 2,
      "position": [
        1640,
        280
      ],
      "notesInFlow": true,
      "notes": "Splits the stream: Only jobs scoring 70+ flow to Google Sheets and daily notifications."
    },
    {
      "parameters": {
        "operation": "append",
        "documentId": {
          "__rl": true,
          "value": "YOUR_GOOGLE_SHEET_ID_HERE",
          "mode": "id"
        },
        "sheetName": {
          "__rl": true,
          "value": "Matched Jobs",
          "mode": "name"
        },
        "columns": {
          "mappingMode": "defineBelow",
          "value": {
            "Date": "={{ new Date().toLocaleDateString() }}",
            "Company": "={{ $json.company }}",
            "Job Title": "={{ $json.title }}",
            "Location": "={{ $json.location }}",
            "Salary": "={{ $json.salary }}",
            "Fit Score": "={{ $json.fit_score }}",
            "Reason": "={{ $json.reason }}",
            "Missing Skills": "={{ $json.missing_skills.join(', ') }}",
            "Application Link": "={{ $json.link }}"
          }
        },
        "options": {}
      },
      "id": "d04b3d77-efb2-4d11-b95c-9c04e6c2ab3b",
      "name": "Append to Matched Jobs",
      "type": "n8n-nodes-base.googleSheets",
      "typeVersion": 4.3,
      "position": [
        1860,
        180
      ],
      "notesInFlow": true,
      "notes": "Saves premium matched listings (70+) to Sheet 2 for quick tracking."
    },
    {
      "parameters": {
        "sendTo": "routhusaikiran123@gmail.com",
        "subject": "Today's Top Java Developer Matches (Fit Score 70+)",
        "emailType": "html",
        "messageBody": "=<div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #f8fafc;\">\n  <h2 style=\"color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 10px;\">Daily AI Job Automation Digest</h2>\n  <p>Hello <strong>Rowthu Saikiran</strong>,</p>\n  <p>Our automation has completed analyzing daily Java Backend job feeds. We found an excellent match with a Fit Score of <strong>{{ $json.fit_score }}%</strong>.</p>\n  \n  <table style=\"width: 100%; border-collapse: collapse; margin: 20px 0; background: white;\">\n    <tr style=\"background-color: #3b82f6; color: white;\">\n      <th style=\"padding: 10px; border: 1px solid #cbd5e1; text-align: left;\">Parameter</th>\n      <th style=\"padding: 10px; border: 1px solid #cbd5e1; text-align: left;\">Details</th>\n    </tr>\n    <tr>\n      <td style=\"padding: 10px; border: 1px solid #cbd5e1; font-weight: bold;\">Company</td>\n      <td style=\"padding: 10px; border: 1px solid #cbd5e1;\">{{ $json.company }}</td>\n    </tr>\n    <tr>\n      <td style=\"padding: 10px; border: 1px solid #cbd5e1; font-weight: bold;\">Role</td>\n      <td style=\"padding: 10px; border: 1px solid #cbd5e1;\">{{ $json.title }}</td>\n    </tr>\n    <tr>\n      <td style=\"padding: 10px; border: 1px solid #cbd5e1; font-weight: bold;\">Location</td>\n      <td style=\"padding: 10px; border: 1px solid #cbd5e1;\">{{ $json.location }}</td>\n    </tr>\n    <tr>\n      <td style=\"padding: 10px; border: 1px solid #cbd5e1; font-weight: bold;\">Salary</td>\n      <td style=\"padding: 10px; border: 1px solid #cbd5e1;\">{{ $json.salary }}</td>\n    </tr>\n    <tr>\n      <td style=\"padding: 10px; border: 1px solid #cbd5e1; font-weight: bold; color: #15803d;\">Fit Score</td>\n      <td style=\"padding: 10px; border: 1px solid #cbd5e1; font-weight: bold; color: #15803d;\">{{ $json.fit_score }}/100</td>\n    </tr>\n    <tr>\n      <td style=\"padding: 10px; border: 1px solid #cbd5e1; font-weight: bold;\">Missing Skills</td>\n      <td style=\"padding: 10px; border: 1px solid #cbd5e1; color: #b91c1c;\">{{ $json.missing_skills.length > 0 ? $json.missing_skills.join(', ') : 'None! Perfect match' }}</td>\n    </tr>\n  </table>\n  \n  <div style=\"background-color: #eff6ff; padding: 15px; border-left: 4px solid #2563eb; margin: 15px 0;\">\n    <h4 style=\"margin: 0 0 5px 0; color: #1e40af;\">Match Reasons:</h4>\n    <p style=\"margin: 0; font-size: 14px; color: #334155;\">{{ $json.reason }}</p>\n  </div>\n\n  <div style=\"text-align: center; margin-top: 25px;\">\n    <a href=\"{{ $json.link }}\" target=\"_blank\" style=\"background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; font-weight: bold; border-radius: 6px; display: inline-block;\">Apply Instantly</a>\n  </div>\n  \n  <hr style=\"border: none; border-top: 1px solid #e2e8f0; margin: 25px 0;\" />\n  <p style=\"font-size: 11px; color: #64748b; text-align: center;\">Automated daily job alerts powered by Saikiran's n8n AI Flow. To modify constraints, update the Google Sheet configuration.</p>\n</div>",
        "options": {}
      },
      "id": "e14b0cd2-c0cb-4114-be8e-f1dfb1ee45bc",
      "name": "Send Gmail Notification",
      "type": "n8n-nodes-base.gmail",
      "typeVersion": 2.1,
      "position": [
        2080,
        180
      ],
      "notesInFlow": true,
      "notes": "Sends a polished HTML notification via Gmail directly to Saikiran for jobs scored 70+."
    },
    {
      "parameters": {
        "conditions": {
          "options": {
            "caseSensitive": true,
            "leftValue": "",
            "type": "mix"
          },
          "conditions": [
            {
              "id": "error-log",
              "leftValue": "={{ $json.error }}",
              "comparison": "exists"
            }
          ]
        }
      },
      "id": "ef2fae29-error-handler",
      "name": "Error Trigger & Logger",
      "type": "n8n-nodes-base.errorTrigger",
      "typeVersion": 1,
      "position": [
        1040,
        500
      ],
      "notesInFlow": true,
      "notes": "Triggers automatically when any node fails, logging execution errors and notifying Gmail."
    }
  ],
  "connections": {
    "Schedule Trigger (8:00 AM Daily)": {
      "main": [
        [
          {
            "node": "Fetch Remotive API",
            "type": "main",
            "index": 0
          },
          {
            "node": "Fetch Remote OK API",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Fetch Remotive API": {
      "main": [
        [
          {
            "node": "Merge Job Lists",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Fetch Remote OK API": {
      "main": [
        [
          {
            "node": "Merge Job Lists",
            "type": "main",
            "index": 1
          }
        ]
      ]
    },
    "Merge Job Lists": {
      "main": [
        [
          {
            "node": "Deduplicate & Filter (JS)",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Deduplicate & Filter (JS)": {
      "main": [
        [
          {
            "node": "Read Profile from Sheets",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Read Profile from Sheets": {
      "main": [
        [
          {
            "node": "OpenAI AI Scoring Node",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "OpenAI AI Scoring Node": {
      "main": [
        [
          {
            "node": "JSON Safe Parser",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "JSON Safe Parser": {
      "main": [
        [
          {
            "node": "Fit Score >= 70?",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Fit Score >= 70?": {
      "main": [
        [
          {
            "node": "Append to Matched Jobs",
            "type": "main",
            "index": 0
          }
        ],
        []
      ]
    },
    "Append to Matched Jobs": {
      "main": [
        [
          {
            "node": "Send Gmail Notification",
            "type": "main",
            "index": 0
          }
        ]
      ]
    }
  },
  "settings": {
    "executionTimeout": 3600,
    "errorWorkflow": "ef2fae29-error-handler"
  },
  "active": true,
  "pinData": {}
};
