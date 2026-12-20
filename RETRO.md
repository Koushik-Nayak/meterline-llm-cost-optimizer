# Development Retrospective

## 1. The hardest bug I encountered and how I found it

One of the most difficult problems was getting the Gemini structured output integration to work with the workload validation schema. The initial connectivity test worked, and Gemini also returned valid JSON when I tested a small schema containing request volume and input token counts. However, the full workload extraction request failed with HTTP 400.

Initially, I suspected that the problem was related to the request configuration or the structure of the generated schema. Since the smaller schema worked, I could narrow the problem down to the full response schema rather than the API credentials.

The original implementation generated the provider schema directly from the Zod validation schema. Gemini reported that the resulting constraint contained too many states for serving. The schema included nested arrays and detailed validation restrictions.

The solution was to separate the provider response schema from application validation. I used a simpler structural JSON schema for Gemini and retained strict Zod validation on the server. This allowed the API to return structured workload data without weakening application-side checks.

I learned that a schema accepted by a TypeScript validation library is not necessarily suitable for an external AI provider. Testing the integration incrementally helped isolate the problem. The final implementation also handles invalid responses and provider failures without preventing users from using the manual calculator.

## 2. A decision I reversed during development

An important decision I reconsidered was how much of the application should be rendered through client-side components.

During the initial development, my priority was getting the complete workload configuration and optimization flow working. The application needed interactive forms, browser persistence, charts and dynamically generated recommendations, so a client-heavy implementation was convenient.

However, the landing page itself did not need most of that interactivity. Loading unnecessary JavaScript before the user interacted with the optimizer was not a good trade-off for a public lead-generation tool.

I changed the implementation to separate static page content from interactive optimizer components. I also introduced lazy loading for functionality that was not immediately required, including parts of the results and AI intake experience.

This refactoring required additional care because some shared definitions and component dependencies were initially missed. Those issues were corrected, and I verified the production build and application behavior again.

The performance-focused changes were recorded in commit 69a5d42. A production mobile Lighthouse audit later achieved 100 across all four categories. After subsequent interface improvements, another audit recorded 99 for performance and 100 for the remaining categories.

This experience changed how I approach frontend development. I would now identify static and interactive responsibilities earlier rather than treating performance as something to address only after completing the features.

## 3. How the AI intake prompt evolved

I developed the AI intake incrementally rather than starting with a complex prompt. The first request simply checked API connectivity. The next version tested whether Gemini could return structured JSON containing basic workload information.

The full extraction prompt introduced additional challenges. A response could be valid JSON while still containing unsupported model identifiers, incorrect percentage values or assumptions that the user had never provided.

One important failure case was a workload referencing an unsupported model. During browser testing, an unsupported-model description produced a safe error response. I did not retain the exact original description or establish the precise provider-side cause, so I cannot reproduce that incident verbatim.

A corresponding automated regression case sets the extracted modelId to "invented-model" and verifies that the response is rejected. This tests the application-side protection independently of Gemini's behavior.

The final prompt explicitly restricts model identifiers to the supported catalogue, prohibits cost calculations and requires inferred fields to include explanations. It also defines conservative defaults for missing information and requires percentages to be represented as decimals between zero and one.

I added an editable review stage so users can correct assumptions before calculating costs. Invalid responses, timeouts and provider errors allow users to continue through manual input.

The main lesson was that prompt instructions alone are insufficient. Reliable AI integration requires structured output, independent validation, transparent assumptions and a usable fallback.

## 4. How I used AI coding tools

I used ChatGPT extensively throughout this assignment as a development assistant. It helped generate implementation code, plan the architecture, explain unfamiliar Next.js concepts, suggest debugging approaches, design tests and prepare technical and business documentation.

My development process involved implementing changes in stages, running commands in GitHub Codespaces, examining errors, testing the application in the browser and reviewing production behavior. I used the results of these checks to guide further changes rather than assuming that generated code was correct.

One specific example of incorrect AI assistance involved OpenAI long-context pricing. An earlier generated pricing implementation contained incorrect output token rates for long-context requests. During the provider pricing review, I compared the implementation with official pricing information and identified the mismatch.

The pricing catalogue and documentation were corrected, and regression tests were added to verify the relevant pricing boundaries. These changes are recorded in commit 3da6c57.

I did not treat AI-generated pricing, model quality classifications or security assumptions as authoritative. These areas required official documentation, explicit assumptions and independent testing. The application itself also deliberately excludes the LLM from financial calculations.

AI assistance significantly accelerated the implementation, but it did not eliminate the need for verification. My biggest takeaway was that generated code should be treated as a proposed implementation, not as evidence that a feature is correct or production-ready.

## 5. Self-assessment

These are my self-ratings at the end of the assignment.

- **Discipline: 8/10.** I committed on several days, documented progress in the build log and finished the main application early, although I could improve how consistently I record decisions and working hours.
- **Code quality: 8/10.** The application separates pricing, validation, optimization and backend responsibilities, but some provider-specific assumptions and integration paths still need stronger verification.
- **Design sense: 8/10.** I built and tested responsive forms, dashboards and public reports, although further usability testing with real users would improve the interface.
- **Problem-solving: 8/10.** I worked through API failures, pricing inconsistencies, deployment issues and frontend problems, while recognizing that I relied substantially on AI assistance for implementation and debugging.
- **Product thinking: 8/10.** I designed the application around useful savings estimates, conditional lead capture and shareable reports, and I spoke with three people who pay for LLM APIs.

I have not rated myself ten in any category because a working demonstration is different from a mature production product. The automated tests and Lighthouse results provide useful engineering evidence, but they do not prove that every recommendation will work for every customer.

My next priorities are acting on the customer feedback (showing each workload's share of spend, the saving versus the current model on each alternative, and a traffic-growth projection), reviewing the remaining limitations and making sure I can independently explain the important implementation decisions during a technical interview.
