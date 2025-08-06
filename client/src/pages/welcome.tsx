import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Header from "@/components/header";

export default function Welcome() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Chat with Your{" "}
              <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Study Materials
              </span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Upload your PDFs, textbooks, and notes. Get instant summaries and ask questions to enhance your learning with AI-powered insights.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/upload">
                <Button className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-lg font-medium transition-colors flex items-center space-x-2">
                  <i className="fas fa-upload"></i>
                  <span>Upload Your First PDF</span>
                </Button>
              </Link>
              <Button variant="outline" className="border-gray-300 hover:border-gray-400 text-gray-700 px-8 py-3 rounded-lg font-medium transition-colors">
                Watch Demo
              </Button>
            </div>
          </div>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-3 gap-8 mt-20">
            <Card className="hover:shadow-xl transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-file-pdf text-indigo-600 text-xl"></i>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Smart PDF Processing</h3>
                <p className="text-gray-600">Upload any PDF and get instant text extraction with intelligent content analysis and organization.</p>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-xl transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-compress-alt text-purple-600 text-xl"></i>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">AI Summarization</h3>
                <p className="text-gray-600">Get comprehensive summaries that highlight key concepts, important points, and main ideas.</p>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-xl transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-cyan-100 rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-comments text-cyan-600 text-xl"></i>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Interactive Q&A</h3>
                <p className="text-gray-600">Ask questions about your materials and get contextual answers powered by advanced AI.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
