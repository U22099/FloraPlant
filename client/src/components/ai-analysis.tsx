import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Camera, Upload, X, Loader2, Eye, Heart, AlertTriangle, CheckCircle } from "lucide-react";

interface AIAnalysisProps {
  isOpen: boolean;
  onClose: () => void;
  plantId?: string;
}

interface AnalysisResult {
  analysis: {
    healthScore: number;
    status: string;
    observations: string[];
    recommendations: string[];
    issues: string[];
  };
  confidence: number;
}

export default function AIAnalysis({ isOpen, onClose, plantId }: AIAnalysisProps) {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const analyzeMutation = useMutation({
    mutationFn: async (image: File) => {
      const formData = new FormData();
      formData.append("image", image);

      const endpoint = plantId 
        ? `/api/plants/${plantId}/analyze`
        : "/api/identify-plant";
      
      const response = await apiRequest("POST", endpoint, formData);
      return response.json();
    },
    onSuccess: (data) => {
      setAnalysisResult(data);
      if (plantId) {
        queryClient.invalidateQueries({ queryKey: ["/api/plants", plantId] });
        queryClient.invalidateQueries({ queryKey: ["/api/plants", plantId, "health"] });
      }
      toast({
        title: "Analysis Complete",
        description: "Your plant has been analyzed successfully!",
      });
    },
    onError: (error) => {
      toast({
        title: "Analysis Failed",
        description: "Failed to analyze the image. Please try again.",
        variant: "destructive",
      });
      console.error("Analysis error:", error);
    },
  });

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setAnalysisResult(null);
  };

  const handleAnalyze = () => {
    if (selectedImage) {
      analyzeMutation.mutate(selectedImage);
    }
  };

  const handleClose = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setAnalysisResult(null);
    onClose();
  };

  const getHealthStatusColor = (status: string) => {
    switch (status) {
      case "excellent":
        return "text-green-600 bg-green-50 border-green-200";
      case "good":
        return "text-green-500 bg-green-50 border-green-200";
      case "fair":
        return "text-yellow-600 bg-yellow-50 border-yellow-200";
      case "poor":
        return "text-orange-600 bg-orange-50 border-orange-200";
      case "critical":
        return "text-red-600 bg-red-50 border-red-200";
      default:
        return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="modal-ai-analysis">
        <DialogHeader>
          <DialogTitle className="text-2xl font-heading font-bold">
            {plantId ? "AI Plant Health Analysis" : "Plant Identification & Analysis"}
          </DialogTitle>
        </DialogHeader>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Image Upload Section */}
          <div>
            <h3 className="font-heading font-semibold text-xl mb-4">Upload Plant Photo</h3>
            
            {imagePreview ? (
              <div className="relative mb-4">
                <img 
                  src={imagePreview} 
                  alt="Plant analysis" 
                  className="w-full h-64 object-cover rounded-lg"
                  data-testid="img-analysis-preview"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2"
                  onClick={removeImage}
                  data-testid="button-remove-analysis-image"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-primary transition-colors mb-4">
                <Camera className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-2">Drag and drop a photo or click to browse</p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  id="analysis-image"
                  data-testid="input-analysis-image"
                />
                <label htmlFor="analysis-image">
                  <Button type="button" asChild>
                    <span className="cursor-pointer">
                      <Upload className="w-4 h-4 mr-2" />
                      Choose Photo
                    </span>
                  </Button>
                </label>
              </div>
            )}
            
            <div className="space-y-3">
              <Button 
                className="w-full" 
                disabled={!selectedImage || analyzeMutation.isPending}
                onClick={handleAnalyze}
                data-testid="button-analyze"
              >
                {analyzeMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4 mr-2" />
                    Analyze Plant
                  </>
                )}
              </Button>
              
              <p className="text-xs text-muted-foreground text-center">
                Upload a clear photo of your plant for the most accurate analysis
              </p>
            </div>
          </div>

          {/* Analysis Results Section */}
          <div>
            <h3 className="font-heading font-semibold text-xl mb-4">Analysis Results</h3>
            
            {analyzeMutation.isPending ? (
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-center space-x-2">
                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    <span>Analyzing your plant...</span>
                  </div>
                  <Progress value={75} className="mt-4" />
                  <p className="text-sm text-muted-foreground text-center mt-2">
                    This may take a few moments
                  </p>
                </CardContent>
              </Card>
            ) : analysisResult ? (
              <div className="space-y-4">
                {/* Health Score */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center text-lg">
                      <Heart className="w-5 h-5 mr-2 text-red-500" />
                      Overall Health
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">Health Score</span>
                      <div className="flex items-center space-x-2">
                        <Badge className={getHealthStatusColor(analysisResult.analysis.status)}>
                          {analysisResult.analysis.status.charAt(0).toUpperCase() + analysisResult.analysis.status.slice(1)}
                        </Badge>
                        <span className="text-lg font-bold text-primary" data-testid="text-analysis-score">
                          {analysisResult.analysis.healthScore}%
                        </span>
                      </div>
                    </div>
                    <Progress value={analysisResult.analysis.healthScore} className="mb-2" />
                    <p className="text-xs text-muted-foreground">
                      Confidence: {Math.round(analysisResult.confidence * 100)}%
                    </p>
                  </CardContent>
                </Card>

                {/* Observations */}
                {analysisResult.analysis.observations.length > 0 && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center text-lg">
                        <CheckCircle className="w-5 h-5 mr-2 text-green-500" />
                        Key Observations
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-1">
                        {analysisResult.analysis.observations.map((obs, index) => (
                          <li key={index} className="text-sm flex items-start space-x-2">
                            <span className="text-primary mt-1">•</span>
                            <span>{obs}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}

                {/* Issues */}
                {analysisResult.analysis.issues.length > 0 && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center text-lg">
                        <AlertTriangle className="w-5 h-5 mr-2 text-yellow-500" />
                        Issues Detected
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-1">
                        {analysisResult.analysis.issues.map((issue, index) => (
                          <li key={index} className="text-sm flex items-start space-x-2">
                            <span className="text-yellow-500 mt-1">⚠</span>
                            <span>{issue}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}

                {/* Recommendations */}
                {analysisResult.analysis.recommendations.length > 0 && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center text-lg">
                        <Heart className="w-5 h-5 mr-2 text-blue-500" />
                        Care Recommendations
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {analysisResult.analysis.recommendations.map((rec, index) => (
                          <div key={index} className="flex items-start space-x-2 text-sm">
                            <span className="text-blue-500 mt-1">💡</span>
                            <span>{rec}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <Eye className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Upload a plant photo to get AI-powered health analysis and care recommendations
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t">
          <Button variant="outline" onClick={handleClose} data-testid="button-close-analysis">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
