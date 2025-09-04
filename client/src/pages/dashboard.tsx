import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plant } from "@shared/schema";
import Navbar from "@/components/navbar";
import PlantCard from "@/components/plant-card";
import AddPlantModal from "@/components/add-plant-modal";
import AIAnalysis from "@/components/ai-analysis";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, BarChart3, Heart, AlertCircle } from "lucide-react";

export default function Dashboard() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);

  const { data: plants = [], isLoading } = useQuery<Plant[]>({
    queryKey: ["/api/plants"],
  });

  const healthyPlants = plants.filter(plant => 
    plant.healthStatus === "excellent" || plant.healthStatus === "good"
  );
  
  const plantsNeedingCare = plants.filter(plant => 
    plant.healthStatus === "fair" || plant.healthStatus === "poor" || plant.healthStatus === "critical"
  );

  const averageHeight = plants.length > 0 
    ? Math.round(plants.reduce((sum, plant) => sum + (plant.currentHeight || 0), 0) / plants.length)
    : 0;

  const averageHealthScore = plants.length > 0
    ? Math.round(plants.reduce((sum, plant) => sum + (plant.healthScore || 0), 0) / plants.length)
    : 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar onAddPlant={() => setIsAddModalOpen(true)} />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 bg-gradient-to-br from-background to-muted">
        <div className="absolute inset-0 z-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1416879595882-3373a0480b5b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080')] bg-cover bg-center"></div>
        
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-4xl mx-auto text-center fade-in">
            <h1 className="text-5xl md:text-6xl font-heading font-bold text-foreground mb-6">
              Nurture Your Plants with
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary ml-3">
                AI Intelligence
              </span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Monitor growth, analyze health, and receive personalized care recommendations for your beloved plants using cutting-edge AI technology.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button 
                size="lg" 
                className="px-8 py-4 text-lg"
                onClick={() => setIsAddModalOpen(true)}
                data-testid="button-get-started"
              >
                Get Started Free
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                className="px-8 py-4 text-lg"
                onClick={() => setIsAnalysisOpen(true)}
                data-testid="button-ai-analysis"
              >
                Try AI Analysis
              </Button>
            </div>
            
            <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
              <Card className="bg-card/60 backdrop-blur-sm border-border">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                    <BarChart3 className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-heading font-semibold mb-2">Smart Tracking</h3>
                  <p className="text-muted-foreground">Monitor growth progress with photo comparisons and detailed analytics.</p>
                </CardContent>
              </Card>
              
              <Card className="bg-card/60 backdrop-blur-sm border-border">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center mb-4">
                    <Heart className="w-6 h-6 text-secondary" />
                  </div>
                  <h3 className="text-lg font-heading font-semibold mb-2">AI Health Analysis</h3>
                  <p className="text-muted-foreground">Get instant health assessments and personalized care recommendations.</p>
                </CardContent>
              </Card>
              
              <Card className="bg-card/60 backdrop-blur-sm border-border">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center mb-4">
                    <AlertCircle className="w-6 h-6 text-accent-foreground" />
                  </div>
                  <h3 className="text-lg font-heading font-semibold mb-2">Offline Storage</h3>
                  <p className="text-muted-foreground">All your plant data stored locally with automatic backup and sync.</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Dashboard Section */}
      <section className="py-16 bg-background" id="dashboard">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-heading font-bold text-foreground mb-2">Your Plant Dashboard</h2>
              <p className="text-muted-foreground">Monitor all your plants at a glance</p>
            </div>
            <div className="flex items-center space-x-4">
              <Card className="p-3">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-secondary rounded-full health-pulse"></div>
                  <span className="text-sm font-medium" data-testid="text-healthy-count">
                    {healthyPlants.length} Healthy
                  </span>
                </div>
              </Card>
              <Card className="p-3">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <span className="text-sm font-medium" data-testid="text-needs-care-count">
                    {plantsNeedingCare.length} Need Care
                  </span>
                </div>
              </Card>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
              {[...Array(4)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <div className="h-48 bg-muted rounded-t-lg"></div>
                  <CardContent className="p-4">
                    <div className="h-4 bg-muted rounded mb-2"></div>
                    <div className="h-3 bg-muted rounded mb-3"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : plants.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
                <Plus className="w-12 h-12 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-heading font-semibold mb-2">No plants yet</h3>
              <p className="text-muted-foreground mb-6">Add your first plant to start monitoring its health and growth</p>
              <Button onClick={() => setIsAddModalOpen(true)} data-testid="button-add-first-plant">
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Plant
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
                {plants.map((plant) => (
                  <PlantCard key={plant.id} plant={plant} />
                ))}
              </div>

              {/* Quick Stats */}
              <Card>
                <CardHeader>
                  <CardTitle className="font-heading">Growth Overview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary" data-testid="text-total-plants">
                        {plants.length}
                      </div>
                      <div className="text-sm text-muted-foreground">Total Plants</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-secondary" data-testid="text-average-height">
                        {averageHeight}cm
                      </div>
                      <div className="text-sm text-muted-foreground">Avg. Height</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-accent-foreground" data-testid="text-healthy-plants">
                        {healthyPlants.length}
                      </div>
                      <div className="text-sm text-muted-foreground">Healthy Plants</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary" data-testid="text-health-score">
                        {averageHealthScore}%
                      </div>
                      <div className="text-sm text-muted-foreground">Health Score</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </section>

      <AddPlantModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
      />
      
      <AIAnalysis 
        isOpen={isAnalysisOpen} 
        onClose={() => setIsAnalysisOpen(false)} 
      />
    </div>
  );
}
