import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertPlantSchema, type InsertPlant } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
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
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Camera, Upload, X } from "lucide-react";
import { z } from "zod";

const addPlantFormSchema = insertPlantSchema.extend({
    name: z.string().min(1, "Plant Name is required"), // Explicitly set name as required
    currentHeight: z.coerce.number().positive().optional(),
});

type AddPlantForm = z.infer<typeof addPlantFormSchema>;

interface AddPlantModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function AddPlantModal({ isOpen, onClose }: AddPlantModalProps) {
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const queryClient = useQueryClient();
    const { toast } = useToast();

    const form = useForm<AddPlantForm>({
        resolver: zodResolver(addPlantFormSchema),
        defaultValues: {
            name: "",
            scientificName: "",
            currentHeight: undefined,
            age: undefined,
            location: "",
            notes: "",
            wateringFrequency: "weekly",
            fertilizingFrequency: "monthly",
            repottingFrequency: "annually",
        },
    });

    const addPlantMutation = useMutation({
        mutationFn: async (data: AddPlantForm) => {
            const formData = new FormData();


            // Add form fields - ensure name is always included
            formData.append("name", data.name); // Data.name is guaranteed to be a string due to zod schema

            // Add other form fields
            Object.entries(data).forEach(([key, value]) => {
                if (key !== "name" && value !== undefined && value !== null && value !== "") {
                    formData.append(key, value.toString());
                }
            });

            // Add image if selected
            if (selectedImage) {
                formData.append("image", selectedImage);
            }
            console.log(formData)
            const response = await apiRequest("POST", "/api/plants", formData);
            return response.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/plants"] });
            toast({
                title: "Success",
                description: "Plant added successfully!",
            });
            handleClose();
        },
        onError: (error) => {
            toast({
                title: "Error",
                description: "Failed to add plant. Please try again.",
                variant: "destructive",
            });
            console.error("Add plant error:", error);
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

    const handleClose = () => {
        form.reset();
        setSelectedImage(null);
        setImagePreview(null);
        onClose();
    };

    const onSubmit = (data: AddPlantForm) => {
        addPlantMutation.mutate(data);
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="modal-add-plant">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-heading font-bold">Add New Plant</DialogTitle>
                    <DialogDescription>
                        Add a new plant to your collection with photo and care information
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        {/* Image Upload */}
                        <div>
                            <FormLabel>Plant Photo</FormLabel>
                            <div className="mt-2">
                                {imagePreview ? (
                                    <div className="relative">
                                        <img
                                            src={imagePreview}
                                            alt="Plant preview"
                                            className="w-full h-48 object-cover rounded-lg"
                                            data-testid="img-plant-preview"
                                        />
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="icon"
                                            className="absolute top-2 right-2"
                                            onClick={removeImage}
                                            data-testid="button-remove-image"
                                        >
                                            <X className="w-4 h-4" />
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary transition-colors">
                                        <Camera className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                                        <p className="text-sm text-muted-foreground mb-2">Click to upload or drag and drop</p>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                            className="hidden"
                                            id="plant-image"
                                            data-testid="input-plant-image"
                                        />
                                        <label htmlFor="plant-image">
                                            <Button type="button" variant="outline" asChild>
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

                        {/* Plant Details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Plant Name *</FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="e.g., My Fiddle Leaf Fig"
                                                {...field}
                                                value={field.value || ""}
                                                data-testid="input-plant-name"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="scientificName"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Scientific Name</FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="e.g., Ficus lyrata"
                                                {...field}
                                                value={field.value || ""}
                                                data-testid="input-scientific-name"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="currentHeight"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Current Height (cm)</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="number"
                                                placeholder="e.g., 45"
                                                {...field}
                                                data-testid="input-plant-height"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="age"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Age</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value || undefined}>
                                            <FormControl>
                                                <SelectTrigger data-testid="select-plant-age">
                                                    <SelectValue placeholder="Select age" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="seedling">Seedling (0-3 months)</SelectItem>
                                                <SelectItem value="young">Young (3-12 months)</SelectItem>
                                                <SelectItem value="mature">Mature (1-3 years)</SelectItem>
                                                <SelectItem value="established">Established (3+ years)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name="location"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Location</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="e.g., Living room by window"
                                            {...field}
                                            value={field.value || ""}
                                            data-testid="input-plant-location"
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
                                    <FormLabel>Care Notes</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            placeholder="Any special care instructions or observations..."
                                            className="h-24 resize-none"
                                            {...field}
                                            value={field.value || ""}
                                            data-testid="textarea-plant-notes"
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Care Schedule */}
                        <div>
                            <h3 className="font-medium mb-3">Care Schedule</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <FormField
                                    control={form.control}
                                    name="wateringFrequency"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-xs">Watering Frequency</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value || undefined}>
                                                <FormControl>
                                                    <SelectTrigger className="text-sm" data-testid="select-watering-frequency">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="daily">Daily</SelectItem>
                                                    <SelectItem value="every-2-days">Every 2 days</SelectItem>
                                                    <SelectItem value="weekly">Weekly</SelectItem>
                                                    <SelectItem value="bi-weekly">Bi-weekly</SelectItem>
                                                    <SelectItem value="monthly">Monthly</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="fertilizingFrequency"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-xs">Fertilizing</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value || undefined}>
                                                <FormControl>
                                                    <SelectTrigger className="text-sm" data-testid="select-fertilizing-frequency">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="weekly">Weekly</SelectItem>
                                                    <SelectItem value="bi-weekly">Bi-weekly</SelectItem>
                                                    <SelectItem value="monthly">Monthly</SelectItem>
                                                    <SelectItem value="seasonal">Seasonal</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="repottingFrequency"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-xs">Repotting</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value || undefined}>
                                                <FormControl>
                                                    <SelectTrigger className="text-sm" data-testid="select-repotting-frequency">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="annually">Annually</SelectItem>
                                                    <SelectItem value="bi-annually">Every 2 years</SelectItem>
                                                    <SelectItem value="as-needed">As needed</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </div>

                        <div className="flex space-x-3 pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                className="flex-1"
                                onClick={handleClose}
                                disabled={addPlantMutation.isPending}
                                data-testid="button-cancel"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                className="flex-1"
                                disabled={addPlantMutation.isPending}
                                data-testid="button-submit-plant"
                            >
                                {addPlantMutation.isPending ? "Adding..." : "Add Plant"}
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
