# AI Study Buddy 🧠

An intelligent study companion that lets you upload PDF documents, get AI-generated summaries, and chat with your study materials using OpenAI's advanced language models.

## Features

✨ **Smart PDF Processing** - Upload any PDF and get instant text extraction with intelligent content analysis  
📝 **AI Summarization** - Get comprehensive summaries highlighting key concepts and important points  
💬 **Interactive Q&A** - Ask questions about your materials and get contextual AI-powered answers  
🎯 **Key Topic Extraction** - Automatically identify and highlight the most important topics  
⏱️ **Reading Time Estimation** - Know how long it will take to read your documents  
📱 **Responsive Design** - Works beautifully on desktop and mobile devices

## Quick Start

### Prerequisites

- Node.js 20+ 
- OpenAI API key

### Installation

1. **Clone and install dependencies:**
   ```bash
   git clone <your-repo-url>
   cd ai-study-buddy
   npm install
   ```

2. **Set up your OpenAI API key:**
   - Get your API key from [OpenAI Platform](https://platform.openai.com/api-keys)
   - Add it to your environment:
     ```bash
     export OPENAI_API_KEY=your_api_key_here
     ```

3. **Start the application:**
   ```bash
   npm run dev
   ```

4. **Open your browser to** `http://localhost:5000`

## How to Use

### 1. Upload Your PDF
- Click "Get Started" or navigate to the upload page
- Drag and drop your PDF or click to browse files
- Supported: PDF files up to 10MB

### 2. Review the Summary
- Wait for AI processing to complete
- Review the generated summary and key topics
- Check word count and estimated reading time

### 3. Start Chatting
- Click "Start Chatting" to begin Q&A
- Ask questions about your document content
- Get intelligent, contextual responses
- View your conversation history

### 4. Upload More Documents
- Click "Upload New File" to analyze additional materials
- Each document has its own chat session

## Technology Stack

### Frontend
- **React** with TypeScript for robust UI development
- **Tailwind CSS** for modern, responsive styling
- **shadcn/ui** components for accessible interface elements
- **TanStack Query** for efficient data fetching and caching
- **Wouter** for lightweight client-side routing

### Backend
- **Express.js** with TypeScript for API server
- **Multer** for handling file uploads
- **pdf-parse** for extracting text from PDFs
- **OpenAI API** for summarization and chat functionality

### Data Storage
- **In-memory storage** for development (easily upgradable to PostgreSQL)
- **Type-safe** operations with Drizzle ORM schema

## API Endpoints

- `POST /api/upload` - Upload and process PDF files
- `GET /api/documents/:id` - Retrieve document details
- `POST /api/documents/:id/chat` - Send chat messages
- `GET /api/documents/:id/messages` - Get chat history
- `DELETE /api/documents/:id/messages` - Clear chat history

## Configuration

### Environment Variables

```bash
OPENAI_API_KEY=your_openai_api_key
NODE_ENV=development
```

### File Limits
- Maximum file size: 10MB
- Supported formats: PDF only
- Text extraction: Automatic via pdf-parse

## Development

### Project Structure
```
├── client/               # React frontend
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── pages/        # Page components
│   │   ├── lib/          # Utilities and types
│   │   └── hooks/        # Custom React hooks
├── server/               # Express backend
│   ├── index.ts          # Server entry point
│   ├── routes.ts         # API route handlers
│   ├── storage.ts        # Data storage interface
│   └── vite.ts           # Development server setup
├── shared/               # Shared types and schemas
└── components.json       # shadcn/ui configuration
```

### Key Features Implemented
- 📁 File upload with drag-and-drop interface
- 🔍 PDF text extraction and analysis
- 🤖 OpenAI GPT-4o integration for summaries and chat
- 📊 Document analytics (word count, reading time, topics)
- 💬 Real-time chat interface with typing indicators
- 📱 Fully responsive design
- ⚡ Type-safe API with comprehensive error handling

## Deployment

### Frontend (Vercel)
1. Connect your GitHub repository to Vercel
2. Set build command: `npm run build`
3. Set output directory: `dist`
4. Deploy automatically on push

### Backend (Render/Railway)
1. Connect repository to your hosting platform
2. Set start command: `npm start`
3. Configure environment variables
4. Deploy with automatic builds

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and test thoroughly
4. Commit with clear messages: `git commit -m "Add feature description"`
5. Push and create a pull request

## License

MIT License - feel free to use this project for learning and development!

## Support

Having issues? Check these common solutions:

- **Upload fails**: Ensure your PDF is under 10MB and contains readable text
- **No AI responses**: Verify your OpenAI API key is correctly set
- **Slow performance**: Large PDFs may take longer to process
- **Chat not working**: Check console for API errors

---

Built with ❤️ using React, Express, and OpenAI