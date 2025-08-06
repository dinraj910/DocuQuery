import { useParams, useLocation, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import Header from "@/components/header";
import MarkdownRenderer from "@/components/markdown-renderer";
import type { Document } from "@shared/schema";

export default function Summary() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();

  const { data: document, isLoading, error } = useQuery<Document>({
    queryKey: ['/api/documents', id],
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <section className="py-12">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-8">
              <Card>
                <CardContent className="p-6">
                  <Skeleton className="h-6 w-48 mb-4" />
                  <Skeleton className="h-16 w-full mb-4" />
                  <div className="grid grid-cols-2 gap-4">
                    <Skeleton className="h-20 w-full" />
                    <Skeleton className="h-20 w-full" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <Skeleton className="h-6 w-32 mb-4" />
                  <div className="flex flex-wrap gap-2">
                    {Array(6).fill(0).map((_, i) => (
                      <Skeleton key={i} className="h-6 w-20" />
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
            <Card className="mt-8">
              <CardContent className="p-8">
                <Skeleton className="h-6 w-48 mb-6" />
                <Skeleton className="h-4 w-full mb-4" />
                <Skeleton className="h-4 w-full mb-4" />
                <Skeleton className="h-4 w-3/4" />
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    );
  }

  if (error || !document) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center min-h-[50vh]">
          <Card>
            <CardContent className="p-8 text-center">
              <i className="fas fa-exclamation-triangle text-red-500 text-4xl mb-4"></i>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Document Not Found</h2>
              <p className="text-gray-600 mb-4">The document you're looking for could not be found.</p>
              <Link href="/upload">
                <Button className="bg-indigo-600 hover:bg-indigo-700">Upload New PDF</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <section className="py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Document Info */}
            <Card className="shadow-lg">
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Document Overview</h3>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <i className="fas fa-file-pdf text-red-500 text-2xl"></i>
                    <div>
                      <p className="font-medium text-gray-900">{document.originalName}</p>
                      <p className="text-sm text-gray-600">{formatFileSize(document.fileSize)}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-4">
                    <div className="bg-indigo-50 rounded-lg p-4 text-center">
                      <p className="text-2xl font-bold text-indigo-600">{document.wordCount?.toLocaleString() || 0}</p>
                      <p className="text-sm text-gray-600">Words</p>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-4 text-center">
                      <p className="text-2xl font-bold text-purple-600">{document.readTimeMinutes || 0}</p>
                      <p className="text-sm text-gray-600">Min Read</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Key Topics */}
            <Card className="shadow-lg">
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Key Topics</h3>
                <div className="flex flex-wrap gap-2">
                  {document.keyTopics && document.keyTopics.length > 0 ? (
                    document.keyTopics.map((topic, index) => (
                      <Badge key={index} variant="secondary" className="bg-indigo-100 text-indigo-700 hover:bg-indigo-200">
                        {topic}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-gray-500 italic">No key topics identified</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* AI Summary */}
          <Card className="mt-8 shadow-lg">
            <CardContent className="p-8">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <i className="fas fa-brain text-white text-sm"></i>
                </div>
                <h3 className="text-xl font-semibold text-gray-900">AI-Generated Summary</h3>
              </div>
              
              <div className="max-w-none text-gray-700">
                {document.summary ? (
                  <MarkdownRenderer content={document.summary} className="text-gray-700" />
                ) : (
                  <p className="text-gray-500 italic">Summary is being generated...</p>
                )}
              </div>

              <div className="mt-6 flex justify-center">
                <Button
                  onClick={() => setLocation(`/chat/${document.id}`)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-lg font-medium transition-colors flex items-center space-x-2"
                >
                  <i className="fas fa-comments"></i>
                  <span>Start Chatting</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
