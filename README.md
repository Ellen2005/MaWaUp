# MaWaUp - Master Your Way Up

This repository contains the source code for MaWaUp, an all-in-one, AI-powered academic ecosystem designed to help students organize their studies, collaborate with peers, and learn more effectively.

## Key Features

*   **Dashboard**: A centralized hub for a quick overview of your academic life and recent activity.
*   **Academic Planner**: Organize courses, track assignments, manage exams, and set academic goals.
*   **MAWA Assistant**: An AI-powered suite of tools including:
    *   **Conversational Chatbot**: Get Socratic-style tutoring on any subject.
    *   **Notes Analyzer**: Summarize and get explanations for uploaded lecture notes, slides, or images.
    *   **Interactive Problem Solver**: A step-by-step guided solver for complex problems.
    *   **Flashcard Generator**: Automatically create flashcards from your study materials.
    *   **Knowledge Path Finder**: Generate a learning roadmap for any topic.
*   **Dynamic Quiz Engine**: Create custom quizzes on any topic, from uploaded materials, with various question types.
*   **Collaborative Study Rooms**: Real-time virtual rooms for group study, featuring:
    *   Shared, collaborative whiteboard with text and drawing tools.
    *   Group chat with AI integration via `@mawa` mentions.
    *   AI-moderated group debates.
    *   Shared Pomodoro timer (Focus Zone).
    *   File sharing for room members.
*   **Community Resource Library**: A shared library where users can contribute and find educational materials like documents, videos, and articles. Features AI-powered search for finding relevant resources.
*   **Knowledge Vault**: A personal, secure cloud storage space for all your study materials.
*   **Gamification System**: Earn Experience Points (XP) and unlock achievement badges for completing tasks, studying, and mastering topics.
*   **Direct Messaging & Inbox**: A full messaging system for one-on-one conversations and an inbox for system notifications and study room invitations.
*   **Digital Literacy Hub**: An in-app guide to teach students essential digital skills for academics and beyond.

## Tech Stack

*   **Framework**: [Next.js](https://nextjs.org/) (App Router)
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
*   **UI Components**: [Shadcn/UI](https://ui.shadcn.com/)
*   **Backend & Database**: [Firebase](https://firebase.google.com/) (Firestore, Authentication, App Hosting)
*   **Generative AI**: [Genkit](https://firebase.google.com/docs/genkit) with Google Gemini models

---

## Project Setup & Deployment

Follow these steps to deploy your own instance of MaWaUp.

### Step 1: Firebase Project Setup

1.  Go to the [Firebase Console](https://console.firebase.google.com/).
2.  Click **"Add project"** and follow the on-screen instructions to create a new project.
3.  Once your project is created, navigate to **Build > Firestore Database** and click **"Create database"**. Start in **test mode** for now.
4.  Navigate to **Build > Authentication** and click **"Get started"**. Enable the **Email/Password** sign-in provider.
5.  Navigate to **Build > App Hosting**. Click **"Get started"** and follow the prompts to link your GitHub account and repository.

### Step 2: Push to GitHub

1.  Create a new repository on [GitHub](https://github.com/new).
2.  Follow the instructions on GitHub to push the local codebase to your new repository.

### Step 3: Deploy from GitHub

1.  Once your repository is linked in the Firebase App Hosting console, a GitHub Action will be automatically set up for you.
2.  Pushing to your main branch will now automatically trigger a new deployment. You can monitor the deployment status in the "Deploys" tab of your App Hosting dashboard or in the "Actions" tab of your GitHub repository.
3.  Once the deployment is complete, your MaWaUp application will be live at the URL provided by Firebase!

---

## Local Development

To run the application locally, follow these steps:

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Run the Development Server**:
    ```bash
    npm run dev
    ```

3.  Open [http://localhost:9002](http://localhost:9002) with your browser to see the result.

## API Endpoints (Genkit Flows)

The application's backend logic is powered by Genkit flows, which act as server-side API endpoints. These are located in `src/ai/flows/`.

*   `aiKnowledgeGapRecommend(input)`: Analyzes student performance to recommend topics for revision.
*   `aiResourceFinderSearch(input)`: Searches for educational resources.
*   `dynamicQuizGenerate(input)`: Generates a custom quiz based on user specifications.
*   `knowledgePathFinder(input)`: Creates a step-by-step learning roadmap for a topic.
*   `mawaAssistantDebate(input)`: Powers the AI opponent in study room debates.
*   `mawaAssistantGenerateFlashcards(input)`: Creates flashcards from text or media.
*   `mawaAssistantProblemSolve(input)`: Provides guided, step-by-step solutions to problems.
*   `mawaAssistantSummarizeExplain(input)`: Summarizes and explains difficult concepts from provided material.
*   `mawaChatbot(input)`: The main conversational AI tutor.
*   `mawaTts(input)`: Converts text to speech.
