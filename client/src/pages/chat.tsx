import { useState, useEffect, useRef } from "react";
import { useParams, useLocation, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import MarkdownRenderer from "@/components/markdown-renderer";
import type { Document, ChatMessage } from "@shared/schema";

export default function Chat() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: document, isLoading: documentLoading } = useQuery<Document>({
    queryKey: ['/api/documents', id],
    enabled: !!id,
  });

  const { data: messages = [], isLoading: messagesLoading } = useQuery<ChatMessage[]>({
    queryKey: ['/api/documents', id, 'messages'],
    enabled: !!id,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest('POST', `/api/documents/${id}/chat`, { message });
      return response.json();
    },
    onMutate: async () => {
      setIsTyping(true);
      setInputValue("");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/documents', id, 'messages'] });
      setIsTyping(false);
    },
    onError: (error: Error) => {
      setIsTyping(false);
      toast({
        title: "Failed to send message",
        description: error.message || "Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
    }
  }, [inputValue]);

  const handleSend = () => {
    const message = inputValue.trim();
    if (message && !sendMessageMutation.isPending) {
      sendMessageMutation.mutate(message);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (date: Date | string) => {
    const d = new Date(date);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (documentLoading) {
    return (
      <div className="h-screen flex flex-col bg-gray-50">
        <div className="bg-white border-b border-gray-200 px-4 py-4">
          <div className="max-w-4xl mx-auto">
            <Skeleton className="h-6 w-64" />
          </div>
        </div>
        <div className="flex-1 p-4">
          <Skeleton className="h-full w-full" />
        </div>
      </div>
    );
  }

  if (!document) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <i className="fas fa-exclamation-triangle text-red-500 text-4xl mb-4"></i>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Document Not Found</h2>
          <Link href="/upload">
            <Button className="bg-indigo-600 hover:bg-indigo-700">Upload New PDF</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <section className="h-screen flex flex-col bg-gray-50">
      {/* Chat Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation(`/summary/${id}`)}
              className="text-gray-500 hover:text-gray-700"
            >
              <i className="fas fa-arrow-left"></i>
            </Button>
            <div>
              <h3 className="font-semibold text-gray-900">{document.originalName}</h3>
              <p className="text-sm text-gray-600">Ask questions about your document</p>
            </div>
          </div>
          <Link href="/upload">
            <Button variant="ghost" className="text-indigo-600 hover:text-indigo-700 text-sm font-medium">
              Upload New File
            </Button>
          </Link>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
          {/* Welcome Message */}
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
              <i className="fas fa-brain text-white text-sm"></i>
            </div>
            <div className="bg-white rounded-lg rounded-tl-none shadow-sm p-4 max-w-md">
              <p className="text-gray-700">
                Hi! I've analyzed your document "{document.originalName}". Feel free to ask me any questions about the content!
              </p>
            </div>
          </div>

          {/* Chat Messages */}
          {messagesLoading ? (
            <div className="space-y-4">
              {Array(3).fill(0).map((_, i) => (
                <div key={i} className="flex items-start space-x-3">
                  <Skeleton className="w-8 h-8 rounded-full" />
                  <Skeleton className="h-16 w-64 rounded-lg" />
                </div>
              ))}
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`flex items-start space-x-3 ${
                  message.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  message.role === 'user' 
                    ? 'bg-gray-300' 
                    : 'bg-gradient-to-br from-indigo-500 to-purple-600'
                }`}>
                  <i className={`fas text-sm ${
                    message.role === 'user' 
                      ? 'fa-user text-gray-600' 
                      : 'fa-brain text-white'
                  }`}></i>
                </div>
                <div className={`rounded-lg shadow-sm p-4 max-w-2xl ${
                  message.role === 'user'
                    ? 'bg-indigo-600 text-white rounded-tr-none'
                    : 'bg-white text-gray-700 rounded-tl-none'
                }`}>
                  {message.role === 'user' ? (
                    <div className="whitespace-pre-wrap">{message.content}</div>
                  ) : (
                    <MarkdownRenderer 
                      content={message.content} 
                      className="text-gray-700" 
                    />
                  )}
                  <div className={`text-xs mt-3 ${
                    message.role === 'user' ? 'text-indigo-100' : 'text-gray-500'
                  }`}>
                    {formatTime(message.createdAt)}
                  </div>
                </div>
              </div>
            ))
          )}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
                <i className="fas fa-brain text-white text-sm"></i>
              </div>
              <div className="bg-white rounded-lg rounded-tl-none shadow-sm p-4">
                <div className="flex items-center space-x-2">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                  <span className="text-gray-500 text-sm">AI is thinking...</span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Chat Input */}
      <div className="bg-white border-t border-gray-200 px-4 py-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-end space-x-3">
            <div className="flex-1">
              <Textarea
                ref={textareaRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask a question about your document..."
                className="resize-none min-h-[44px] max-h-[120px]"
                rows={1}
              />
            </div>
            <Button
              onClick={handleSend}
              disabled={!inputValue.trim() || sendMessageMutation.isPending}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 p-3 rounded-lg transition-colors disabled:cursor-not-allowed"
            >
              <i className="fas fa-paper-plane"></i>
            </Button>
          </div>
          <div className="mt-2 flex items-center justify-between text-sm text-gray-500">
            <p>Press Shift+Enter for new line</p>
            <p>{inputValue.length}/500 characters</p>
          </div>
        </div>
      </div>
    </section>
  );
}
