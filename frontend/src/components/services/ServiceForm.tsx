import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import type { Service } from "@/types/api/service";
import { useState, useEffect } from "react";
import { branchService } from "@/services/branchService";
import { serviceSchema } from "@/schemas/serviceSchema";
import type { ServiceFormValues } from "@/schemas/serviceSchema";
interface BaseServiceFormProps {
  defaultValues?: Partial<ServiceFormValues>;
  isLoading?: boolean;
}

interface CreateServiceFormProps extends BaseServiceFormProps {
  mode: 'create';
  onSubmit: (data: Service) => void;
}

interface UpdateServiceFormProps extends BaseServiceFormProps {
  mode: 'update';
  onSubmit: (data: Partial<Service>) => void;
}

type ServiceFormProps = CreateServiceFormProps | UpdateServiceFormProps;

interface Branch {
  id: string;  // MongoDB ObjectID string
  name: string;
}

export const ServiceForm = ({ 
  onSubmit, 
  defaultValues,
  isLoading = false,
  mode 
}: ServiceFormProps) => {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [isLoadingBranches, setIsLoadingBranches] = useState(false);

  const form = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      branchId: "",
      ...defaultValues
    }
  });

  useEffect(() => {
    const fetchBranches = async () => {
      try {
        setIsLoadingBranches(true);
        const response = await branchService.getAll();
        setBranches(response.items.map(branch => ({
          id: branch.id.toString(),  // Convert to string (ObjectID)
          name: branch.name
        })));
      } catch (error) {
        console.error('Failed to fetch branches:', error);
      } finally {
        setIsLoadingBranches(false);
      }
    };

    fetchBranches();
  }, []);

  const handleSubmit = (data: ServiceFormValues) => {
    if (mode === 'create') {
      onSubmit({
        name: data.name,
        description: data.description,
        price: data.price,
        branchId: data.branchId  // Already a string (ObjectID)
      });
    } else {
      onSubmit({
        name: data.name,
        description: data.description,
        price: data.price,
        branchId: data.branchId  // Already a string (ObjectID)
      });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Service Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Breakfast, Spa, Laundry" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Describe the service..." 
                  {...field}
                  rows={4}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="price"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Price (VND)</FormLabel>
              <FormControl>
                <Input 
                  type="number" 
                  step="1000"
                  min="0"
                  placeholder="Enter price in VND (e.g., 50000)" 
                  {...field}
                  onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                  value={field.value || ''}
                />
              </FormControl>
              <FormMessage />
              <p className="text-xs text-muted-foreground">
                Enter price in Vietnamese Dong (VND). Example: 50,000 VND
              </p>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="branchId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Branch</FormLabel>
              <Select 
                onValueChange={field.onChange} 
                defaultValue={field.value}
                disabled={isLoadingBranches}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select branch" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {branches.map((branch) => (
                    <SelectItem key={branch.id} value={branch.id}>
                      {branch.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-4">
          <Button type="submit" disabled={isLoading || isLoadingBranches}>
            {isLoading ? "Saving..." : mode === 'create' ? "Create Service" : "Update Service"}
          </Button>
        </div>
      </form>
    </Form>
  );
};

