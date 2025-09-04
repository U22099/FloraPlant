import { Link } from "wouter";
import { Plant } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, Calendar, Ruler } from "lucide-react";
import { format } from "date-fns";

interface PlantCardProps {
  plant: Plant;
}

export default function PlantCard({ plant }: PlantCardProps) {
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
    <Card className="plant-card overflow-hidden hover:shadow-lg transition-all duration-300" data-testid={`card-plant-${plant.id}`}>
      <div className="aspect-video overflow-hidden">
        {plant.imageUrl ? (
          <img 
            src={plant.imageUrl} 
            alt={plant.name}
            className="w-full h-48 object-cover transition-transform duration-300 hover:scale-105"
            data-testid={`img-plant-${plant.id}`}
          />
        ) : (
          <div className="w-full h-48 bg-muted flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
                <div className="w-8 h-8 bg-primary/20 rounded-full"></div>
              </div>
              <p className="text-sm text-muted-foreground">No image</p>
            </div>
          </div>
        )}
      </div>
      
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-heading font-semibold text-lg truncate" data-testid={`text-plant-name-${plant.id}`}>
            {plant.name}
          </h3>
          <div className="flex items-center space-x-1">
            <div className={`w-2 h-2 rounded-full ${getHealthStatusColor(plant.healthStatus || "unknown")}`}></div>
            <Badge variant="secondary" className="text-xs" data-testid={`badge-health-${plant.id}`}>
              {getHealthStatusText(plant.healthStatus || "unknown")}
            </Badge>
          </div>
        </div>
        
        <div className="text-sm text-muted-foreground mb-3 space-y-1">
          {plant.location && (
            <p className="truncate">{plant.location}</p>
          )}
          {plant.scientificName && (
            <p className="italic truncate">{plant.scientificName}</p>
          )}
          {plant.createdAt && (
            <div className="flex items-center">
              <Calendar className="w-3 h-3 mr-1" />
              <span>Added {format(new Date(plant.createdAt), "MMM d, yyyy")}</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center text-sm">
            {plant.currentHeight ? (
              <>
                <Ruler className="w-3 h-3 mr-1 text-muted-foreground" />
                <span className="font-medium" data-testid={`text-height-${plant.id}`}>
                  {plant.currentHeight}cm
                </span>
              </>
            ) : (
              <span className="text-muted-foreground">Height not recorded</span>
            )}
          </div>
          
          <Link href={`/plant/${plant.id}`}>
            <Button variant="ghost" size="sm" data-testid={`button-view-${plant.id}`}>
              <Eye className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
