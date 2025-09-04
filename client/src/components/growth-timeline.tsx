import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertGrowthRecordSchema, type GrowthRecord } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Camera, Plus, TrendingUp, Calendar, Ruler, Upload, X } from "lucide-react";
import { format } from "date-fns";
import { z } from "zod";

const addGrowthRecordSchema = insertGrowthRecordSchema.omit({ plantId: true }).extend({
  height: z.coerce.number().positive().optional(),
});

type AddGrowthRecordForm = z.infer<typeof addGrowthRecordSchema>;

interface GrowthTimelineProps {
  plantId: string;
  growthRecords: GrowthRecord[];
}

export default function GrowthTimeline({ plantId, growthRecords }: GrowthTimelineProps) {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const form = useForm<AddGrowthRecordForm>({
    resolver: zodResolver(addGrowthRecordSchema),
    defaultValues: {
      height: undefined,
      notes: "",
    },
  });

  const addRecordMutation = useMutation({
    mutationFn: async (data: AddGrowthRecordForm) => {
      const formData = new FormData();
      
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          formData.append(key, value.toString());
        }
      });
      
      if (selectedImage) {
        formData.append("image", selectedImage);
      }

      const response = await apiRequest("POST", `/api/plants/${plantId}/growth`, formData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/plants", plantId, "growth"] });
      queryClient.invalidateQueries({ queryKey: ["/api/plants", plantId] });
      toast({
        title: "Success",
        description: "Growth record added successfully!",
      });
      handleCloseModal();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to add growth record. Please try again.",
        variant: "destructive",
      });
      console.error("Add growth record error:", error);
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
  };

  const handleCloseModal = () => {
    setIsAddModalOpen(false);
    form.reset();
    setSelectedImage(null);
    setImagePreview(null);
  };

  const onSubmit = (data: AddGrowthRecordForm) => {
    addRecordMutation.mutate(data);
  };

  const getTimelinePosition = (index: number) => {
    if (index === 0) return "Now";
    const months = index;
    return `${months}M ago`;
  };

  const getTimelineColor = (index: number) => {
    if (index === 0) return "bg-secondary";
    if (index <= 2) return "bg-accent";
    return "bg-muted";
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="font-heading flex items-center">
              <TrendingUp className="w-5 h-5 mr-2" />
              Growth Timeline
            </CardTitle>
            <Button onClick={() => setIsAddModalOpen(true)} data-testid="button-add-growth-record">
              <Plus className="w-4 h-4 mr-2" />
              Add Progress Photo
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {growthRecords.length === 0 ? (
            <div className="text-center py-12">
              <Camera className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No growth records yet</h3>
              <p className="text-muted-foreground mb-4">
                Start tracking your plant's growth by adding progress photos
              </p>
              <Button onClick={() => setIsAddModalOpen(true)} data-testid="button-add-first-record">
                <Camera className="w-4 h-4 mr-2" />
                Add First Photo
              </Button>
            </div>
          ) : (
            <div className="relative">
              <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-border"></div>
              
              <div className="space-y-8">
                {growthRecords.map((record, index) => (
                  <div key={record.id} className="relative flex items-start space-x-6" data-testid={`growth-record-${record.id}`}>
                    <div className={`relative z-10 w-16 h-16 ${getTimelineColor(index)} rounded-full flex items-center justify-center border-4 border-background`}>
                      <span className="text-sm font-semibold">
                        {getTimelinePosition(index)}
                      </span>
                    </div>
                    
                    <div className="flex-1">
                      <Card className="bg-muted/50">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-3">
                              <Calendar className="w-4 h-4 text-muted-foreground" />
                              <h4 className="font-medium" data-testid={`text-record-date-${record.id}`}>
                                {format(new Date(record.recordedAt || Date.now()), "MMM d, yyyy")}
                              </h4>
                            </div>
                            {record.height && (
                              <div className="flex items-center space-x-2">
                                <Ruler className="w-4 h-4 text-muted-foreground" />
                                <Badge variant="secondary" data-testid={`badge-height-${record.id}`}>
                                  {record.height}cm
                                </Badge>
                              </div>
                            )}
                          </div>
                          
                          {record.imageUrl && (
                            <div className="mb-3">
                              <img 
                                src={record.imageUrl} 
                                alt={`Growth record from ${format(new Date(record.recordedAt || Date.now()), "MMM d, yyyy")}`}
                                className="w-full h-48 object-cover rounded-lg"
                                data-testid={`img-record-${record.id}`}
                              />
                            </div>
                          )}
                          
                          {record.notes && (
                            <p className="text-sm text-muted-foreground" data-testid={`text-notes-${record.id}`}>
                              {record.notes}
                            </p>
                          )}
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {growthRecords.length > 1 && (
            <div className="mt-8 bg-muted/50 rounded-xl p-6">
              <h4 className="font-heading font-semibold mb-4">Growth Statistics</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <div className="text-xl font-bold text-primary">
                    {growthRecords.length}
                  </div>
                  <div className="text-xs text-muted-foreground">Total Records</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-secondary">
                    {growthRecords[0]?.height && growthRecords[growthRecords.length - 1]?.height 
                      ? `+${(growthRecords[0].height! - growthRecords[growthRecords.length - 1].height!).toFixed(1)}cm`
                      : "N/A"
                    }
                  </div>
                  <div className="text-xs text-muted-foreground">Total Growth</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-accent-foreground">
                    📸
                  </div>
                  <div className="text-xs text-muted-foreground">Photos</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-primary">
                    📈
                  </div>
                  <div className="text-xs text-muted-foreground">Trend</div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Growth Record Modal */}
      <Dialog open={isAddModalOpen} onOpenChange={handleCloseModal}>
        <DialogContent className="max-w-lg" data-testid="modal-add-growth-record">
          <DialogHeader>
            <DialogTitle className="font-heading">Add Growth Record</DialogTitle>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Image Upload */}
              <div>
                <FormLabel>Progress Photo</FormLabel>
                <div className="mt-2">
                  {imagePreview ? (
                    <div className="relative">
                      <img 
                        src={imagePreview} 
                        alt="Growth record preview" 
                        className="w-full h-48 object-cover rounded-lg"
                        data-testid="img-growth-preview"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2"
                        onClick={removeImage}
                        data-testid="button-remove-growth-image"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-border rounded-lg p-4 text-center hover:border-primary transition-colors">
                      <Camera className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground mb-2">Add a progress photo</p>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                        id="growth-image"
                        data-testid="input-growth-image"
                      />
                      <label htmlFor="growth-image">
                        <Button type="button" variant="outline" size="sm" asChild>
                          <span className="cursor-pointer">
                            <Upload className="w-4 h-4 mr-2" />
                            Choose Photo
                          </span>
                        </Button>
                      </label>
                    </div>
                  )}
                </div>
              </div>

              <FormField
                control={form.control}
                name="height"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Current Height (cm)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="e.g., 42" 
                        {...field} 
                        data-testid="input-growth-height"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes (Optional)</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Any observations about growth, health, or changes..."
                        className="h-20 resize-none"
                        {...field} 
                        value={field.value || ""}
                        data-testid="textarea-growth-notes"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex space-x-3 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  className="flex-1"
                  onClick={handleCloseModal}
                  disabled={addRecordMutation.isPending}
                  data-testid="button-cancel-growth"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="flex-1"
                  disabled={addRecordMutation.isPending}
                  data-testid="button-submit-growth"
                >
                  {addRecordMutation.isPending ? "Adding..." : "Add Record"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}
