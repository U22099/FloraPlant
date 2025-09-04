import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Plant, GrowthRecord, HealthAnalysis } from "@shared/schema";
import Navbar from "@/components/navbar";
import GrowthTimeline from "@/components/growth-timeline";
import AIAnalysis from "@/components/ai-analysis";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Camera, TrendingUp, Heart, AlertCircle, Droplets, Sun, Thermometer } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";

export default function PlantDetail() {
  const { id } = useParams();
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);

  const { data: plant, isLoading: plantLoading } = useQuery<Plant>({
    queryKey: ["/api/plants", id],
  });

  const { data: growthRecords = [] } = useQuery<GrowthRecord[]>({
    queryKey: ["/api/plants", id, "growth"],
    enabled: !!id,
  });

  const { data: latestAnalysis } = useQuery<HealthAnalysis>({
    queryKey: ["/api/plants", id, "health", "latest"],
    enabled: !!id,
  });

  if (plantLoading || !plant) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-muted rounded w-1/4 mb-8"></div>
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <div className="h-96 bg-muted rounded-lg mb-8"></div>
                <div className="h-64 bg-muted rounded-lg"></div>
              </div>
              <div className="space-y-6">
                <div className="h-48 bg-muted rounded-lg"></div>
                <div className="h-32 bg-muted rounded-lg"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const getHealthStatusColor = (status: string) => {
    switch (status) {
      case "excellent":
        return "bg-green-500";
      case "good":
        return "bg-green-400";
      case "fair":
        return "bg-yellow-500";
      case "poor":
        return "bg-orange-500";
      case "critical":
        return "bg-red-500";
      default:
        return "bg-gray-400";
    }
  };

  const getHealthStatusText = (status: string) => {
    switch (status) {
      case "excellent":
        return "Excellent";
      case "good":
        return "Good";
      case "fair":
        return "Fair";
      case "poor":
        return "Poor";
      case "critical":
        return "Critical";
      default:
        return "Unknown";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/">
            <Button variant="ghost" className="mb-4" data-testid="button-back">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-heading font-bold text-foreground mb-2">{plant.name}</h1>
              {plant.scientificName && (
                <p className="text-lg text-muted-foreground italic">{plant.scientificName}</p>
              )}
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${getHealthStatusColor(plant.healthStatus || "unknown")}`}></div>
                <Badge variant="secondary" data-testid="badge-health-status">
                  {getHealthStatusText(plant.healthStatus || "unknown")}
                </Badge>
              </div>
              <Button onClick={() => setIsAnalysisOpen(true)} data-testid="button-analyze-health">
                <Camera className="w-4 h-4 mr-2" />
                Analyze Health
              </Button>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Plant Image */}
            <Card className="mb-8">
              <CardContent className="p-0">
                {plant.imageUrl ? (
                  <img 
                    src={plant.imageUrl} 
                    alt={plant.name}
                    className="w-full h-96 object-cover rounded-lg"
                    data-testid="img-plant-main"
                  />
                ) : (
                  <div className="w-full h-96 bg-muted rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <Camera className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No image available</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Growth Timeline */}
            <GrowthTimeline plantId={plant.id} growthRecords={growthRecords} />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Plant Info */}
            <Card>
              <CardHeader>
                <CardTitle className="font-heading">Plant Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Height</label>
                  <p className="text-lg font-semibold" data-testid="text-plant-height">
                    {plant.currentHeight ? `${plant.currentHeight}cm` : "Not recorded"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Age</label>
                  <p className="text-lg font-semibold" data-testid="text-plant-age">
                    {plant.age || "Unknown"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Location</label>
                  <p className="text-lg font-semibold" data-testid="text-plant-location">
                    {plant.location || "Not specified"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Added</label>
                  <p className="text-lg font-semibold" data-testid="text-plant-created">
                    {plant.createdAt ? format(new Date(plant.createdAt), "MMM d, yyyy") : "Unknown"}
                  </p>
                </div>
                {plant.notes && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Notes</label>
                    <p className="text-sm" data-testid="text-plant-notes">{plant.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Health Status */}
            {latestAnalysis && (
              <Card>
                <CardHeader>
                  <CardTitle className="font-heading flex items-center">
                    <Heart className="w-5 h-5 mr-2 text-red-500" />
                    Health Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Health Score</span>
                        <span className="text-lg font-bold text-primary" data-testid="text-health-score">
                          {latestAnalysis.analysis?.healthScore || 0}%
                        </span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full transition-all duration-300" 
                          style={{ width: `${latestAnalysis.analysis?.healthScore || 0}%` }}
                        ></div>
                      </div>
                    </div>
                    
                    {latestAnalysis.analysis?.observations && latestAnalysis.analysis.observations.length > 0 && (
                      <div>
                        <h4 className="font-medium mb-2">Recent Observations</h4>
                        <ul className="text-sm space-y-1">
                          {latestAnalysis.analysis.observations.slice(0, 3).map((obs, index) => (
                            <li key={index} className="text-muted-foreground">• {obs}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    <p className="text-xs text-muted-foreground">
                      Last analyzed: {format(new Date(latestAnalysis.analyzedAt || Date.now()), "MMM d, yyyy")}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Care Schedule */}
            <Card>
              <CardHeader>
                <CardTitle className="font-heading">Care Schedule</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Droplets className="w-5 h-5 text-blue-500" />
                  <div>
                    <p className="font-medium">Watering</p>
                    <p className="text-sm text-muted-foreground" data-testid="text-watering-frequency">
                      {plant.wateringFrequency || "Weekly"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Sun className="w-5 h-5 text-yellow-500" />
                  <div>
                    <p className="font-medium">Fertilizing</p>
                    <p className="text-sm text-muted-foreground" data-testid="text-fertilizing-frequency">
                      {plant.fertilizingFrequency || "Monthly"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <TrendingUp className="w-5 h-5 text-green-500" />
                  <div>
                    <p className="font-medium">Repotting</p>
                    <p className="text-sm text-muted-foreground" data-testid="text-repotting-frequency">
                      {plant.repottingFrequency || "Annually"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Care Recommendations */}
            {latestAnalysis?.analysis?.recommendations && latestAnalysis.analysis.recommendations.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="font-heading flex items-center">
                    <AlertCircle className="w-5 h-5 mr-2 text-yellow-500" />
                    AI Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {latestAnalysis.analysis.recommendations.map((rec, index) => (
                      <li key={index} className="text-sm flex items-start space-x-2">
                        <span className="text-primary">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      <AIAnalysis 
        isOpen={isAnalysisOpen} 
        onClose={() => setIsAnalysisOpen(false)}
        plantId={plant.id}
      />
    </div>
  );
}
