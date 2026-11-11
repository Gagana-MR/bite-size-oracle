# Bite Size Oracle

Connect my existing food image upload feature to my FastAPI backend for AI food recognition and calorie estimation.

Requirements:

1. Keep the current UI, design, styling, and existing calorie information.

2. When a user uploads a food image, send the image as multipart/form-data to the backend endpoint "/predict".

3. Show a loading state while the AI analyzes the image.

4. Display the recognized food name, estimated portion in grams, estimated calories, and confidence.

5. Handle errors clearly, including failed requests and invalid images.

6. Remove the message “Automatic AI recognition isn't connected yet” and remove the manual dish-selection fallback.

7. Store the backend URL in an environment variable named "VITE_API_URL". Do not hardcode localhost.

8. Do not expose API keys or secrets in frontend code.

9. Tell me which files you changed and what backend URL I need to configure.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://bite-size-oracle.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/e347a5ca-dd52-4738-b158-debf3825afd7).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
