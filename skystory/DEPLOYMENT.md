# Deployment Guide for SkyStory AI

This guide provides step-by-step instructions to deploy the SkyStory AI project to Vercel.

> [!WARNING]
> **Never commit `.env.local`.** Secret environment variables must not be pushed to source control. They must be added manually in the Vercel dashboard.

---

## Step 1: Push the Project to GitHub

1. Create a new repository on [GitHub](https://github.com/new). Leave it empty (do not add a README, license, or `.gitignore` file).
2. Open your terminal in the `skystory` directory.
3. If Git is not initialized yet, initialize it:
   ```bash
   git init
   ```
4. Stage and commit all files:
   ```bash
   git add .
   git commit -m "Initial commit for SkyStory AI"
   ```
5. Link your local project to your new GitHub repository (replace `your-username` and `your-repo-name` with your actual GitHub details):
   ```bash
   git remote add origin https://github.com/your-username/your-repo-name.git
   git branch -M main
   ```
6. Push the code to GitHub:
   ```bash
   git push -u origin main
   ```

---

## Step 2: Import Project to Vercel

1. Navigate to the [Vercel Dashboard](https://vercel.com/new). Log in with your GitHub account.
2. Click **Import** next to your newly created GitHub repository.
3. In the **Configure Project** window:
   * **Project Name**: `skystory` (or your preferred project name)
   * **Framework Preset**: Ensure `Next.js` is selected (Vercel will auto-detect this via `vercel.json`).
   * **Root Directory**: Select `./` (Vercel will build from the root config).

---

## Step 3: Add Environment Variables

Before clicking Deploy, expand the **Environment Variables** section and add the following secret keys:

1. **`GEMINI_API_KEY`**: Paste your Google AI Studio API key (retrieved from [Google AI Studio](https://aistudio.google.com/)).
2. Click **Add**.

---

## Step 4: Trigger and Run Production Deploy

1. Click the **Deploy** button.
2. Vercel will launch the build container, download dependencies, run the Next.js production compiler, and optimize assets.
3. Once completed, Vercel will display a "Congratulations" screen with a screenshot preview of the live site.

---

## Step 5: Verify the Live Deployment

1. Click on the dashboard preview or copy the **Production URL** provided by Vercel.
2. Visit the live URL in your web browser.
3. **Verify the Landing Page**:
   * Click **Detect My Location** or search manually for a city (e.g., "Paris" or "Tokyo").
   * Confirm that geocoding works and redirects you to the `/story` dashboard.
4. **Verify the Stargazing Dashboard**:
   * Verify the orbital telemetry loading cycle animations.
   * Verify that the AI story, live telemetry events (ISS pass, Moon phase, asteroids, sunrise), audio narration play controls, and share card render correctly without errors.
