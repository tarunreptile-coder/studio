# **App Name**: JurisMind

## Core Features:

- RAG Search: Allows users to search downloaded content using Retrieval-Augmented Generation. It sends search queries to the backend API endpoint `https://n63lvu2frh7tchqi5taofnrwai0iszkt.lambda-url.us-east-1.on.aws/` with the session ID, search prompt, and knowledge base ID. The API's response will populate the UI.
- Session Management: Implements a `getOrCreateSessionId` function that retrieves the session ID from local storage or generates and stores a new one if it doesn't exist. This ID is sent with each search request to the RAG endpoint.
- Search Input: Provides a search input field where users can enter their search queries.  The input should allow the user to type 'search downloaded content', as the image shows, and should be similar to the image provided.
- Search Button: A button that, when clicked, triggers the RAG search with the current input query. Should look similar to the image provided.
- Display search results: Renders the `generatedText` from the api response with the content from sources `x-amz-bedrock-kb-source-uri`, metadata,  and source document URL from `link` inside of sources object. 

## Style Guidelines:

- Primary color: Dark blue (#213555), reminiscent of traditional legal documents.
- Background color: Light gray (#F0F0F0) to provide a neutral backdrop, allowing content to stand out.
- Accent color: Soft gold (#A89A83) for highlighting important elements, giving a sense of authority.
- Body and headline font: 'Literata', a serif font for readability, clarity and a traditional, literary feel.
- Use minimalist icons related to document search.
- Layout inspired by a search panel (see image). Consider card based layout
- Subtle animations or transitions when displaying search results to provide a smooth user experience.