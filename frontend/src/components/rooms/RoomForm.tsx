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
import { Button } from "@/components/ui/button";
import type { CreateRoomRequest, UpdateRoomRequest, RoomStatus } from "@/types/api/room";
import { useState, useEffect } from "react";
import { branchService } from "@/services/branchService";
import { roomTypeService } from "@/services/roomTypeService";
import { roomSchema } from "@/schemas/roomSchema";
import type { RoomFormValues } from "@/types/room";
import { roomStatusOptions } from "@/types/room";
import type { RoomType } from "@/types/api/roomType";
interface BaseRoomFormProps {
  defaultValues?: Partial<RoomFormValues>;
  isLoading?: boolean;
}

interface CreateRoomFormProps extends BaseRoomFormProps {
  mode: 'create';
  onSubmit: (data: CreateRoomRequest) => void;
}

interface UpdateRoomFormProps extends BaseRoomFormProps {
  mode: 'update';
  onSubmit: (data: UpdateRoomRequest) => void;
}

type RoomFormProps = CreateRoomFormProps | UpdateRoomFormProps;

interface Branch {
  id: string;  // MongoDB ObjectID
  name: string;
}

export const RoomForm = ({ 
  onSubmit, 
  defaultValues,
  isLoading = false,
  mode 
}: RoomFormProps) => {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [isLoadingBranches, setIsLoadingBranches] = useState(false);
  const [isLoadingRoomTypes, setIsLoadingRoomTypes] = useState(false);

  const form = useForm<RoomFormValues>({
    resolver: zodResolver(roomSchema),
    defaultValues: {
      room_number: "",
      room_type_id: "",
      status: "0",
      floor: 1,
      branch_id: "",
      ...defaultValues
    }
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoadingBranches(true);
        setIsLoadingRoomTypes(true);
        
        const [branchesResponse, roomTypesResponse] = await Promise.all([
          mode === 'create' ? branchService.getAll() : Promise.resolve(null),
          roomTypeService.getAll()
        ]);
        
        if (branchesResponse) {
          setBranches(branchesResponse.items.map(branch => ({
            id: branch.id.toString(),  // Convert to string (ObjectID)
            name: branch.name
          })));
        }
        
        setRoomTypes(roomTypesResponse);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setIsLoadingBranches(false);
        setIsLoadingRoomTypes(false);
      }
    };

    fetchData();
  }, [mode]);

  const handleSubmit = (values: RoomFormValues) => {
    if (mode === 'create') {
      const createRequest: CreateRoomRequest = {
        branchId: values.branch_id,  // Already a string (ObjectID)
        roomTypeId: values.room_type_id,  // Already a string (ObjectID)
        roomNumber: values.room_number,
        status: parseInt(values.status) as RoomStatus,
        floor: values.floor
      };
      onSubmit(createRequest);
    } else {
      const updateRequest: UpdateRoomRequest = {
        roomTypeId: values.room_type_id,  // Already a string (ObjectID)
        roomNumber: values.room_number,
        status: parseInt(values.status) as RoomStatus,
        floor: values.floor
      };
      onSubmit(updateRequest);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="room_number"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Room Number <span className="text-destructive">*</span></FormLabel>
              <FormControl>
                <Input 
                  type="text"
                  placeholder="e.g. 101" 
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="room_type_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Room Type <span className="text-destructive">*</span></FormLabel>
              <Select onValueChange={field.onChange} value={field.value} disabled={isLoadingRoomTypes}>
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={isLoadingRoomTypes ? 'Loading...' : 'Select room type'} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {roomTypes.map((type) => (
                    <SelectItem key={type.id} value={type.id}>
                      {type.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="status"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Status <span className="text-destructive">*</span></FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {roomStatusOptions.map((status) => {
                    let statusLabel = status.name;
                    switch (status.id) {
                      case "0":
                        statusLabel = 'Available';
                        break;
                      case "1":
                        statusLabel = 'Occupied';
                        break;
                      case "2":
                        statusLabel = 'Maintenance';
                        break;
                      case "3":
                        statusLabel = 'Cleaning';
                        break;
                    }
                    return (
                      <SelectItem key={status.id} value={status.id}>
                        {statusLabel}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="floor"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Floor <span className="text-destructive">*</span></FormLabel>
              <FormControl>
                <Input 
                  type="number" 
                  min="0"
                  max="100"
                  placeholder="Floor number" 
                  {...field}
                  onChange={(e) => field.onChange(parseInt(e.target.value))}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {mode === 'create' && (
          <FormField
            control={form.control}
            name="branch_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Branch <span className="text-destructive">*</span></FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select branch" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {branches.map((branch) => (
                      <SelectItem key={branch.id} value={branch.id.toString()}>
                        {branch.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <Button type="submit" disabled={isLoading || isLoadingBranches}>
          {isLoading 
            ? (mode === 'update' ? "Saving Changes..." : "Creating Room...") 
            : (mode === 'update' ? "Save" : "Create Room")
          }
        </Button>
      </form>
    </Form>
  );
};
