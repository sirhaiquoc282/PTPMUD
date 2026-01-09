import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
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
import type { Guest, GuestReq } from "@/types/api/guest";
import { guestSchema, type GuestFormValues } from "@/schemas/guestSchema";
interface GuestFormProps {
  onSubmit: (data: Guest) => void;
  defaultValues?: Partial<GuestFormValues>;
  isLoading?: boolean;
  mode?: 'create' | 'update';
}

export const GuestForm = ({
  onSubmit,
  defaultValues,
  isLoading = false,
  mode = 'create'
}: GuestFormProps) => {
  const ID_PROOF_TYPES = [
    { value: 0, label: 'Passport' },
    { value: 1, label: "Driver's License" },
    { value: 2, label: 'National ID' }
  ] as const;

  const GENDER_OPTIONS = [
    { value: 0, label: 'Male' },
    { value: 1, label: 'Female' }
  ] as const;
  const form = useForm<GuestFormValues>({
    resolver: zodResolver(guestSchema),
    defaultValues: {
      first_name: "",
      last_name: "",
      gender: 0,
      id_proof_type: 0,
      id_proof_number: "",
      email: "",
      phone: "",
      address: "",
      guest_type: 'Regular' as const,
      ...defaultValues
    },
  });

  const handleSubmit = async (data: GuestFormValues) => {
    try {
      const genderMap = {
        0: 'Male',
        1: 'Female'
      } as const;

      const idProofTypeMap = {
        0: 'Passport',
        1: 'DriverLicense',
        2: 'NationalId'
      } as const;

      const guestData: GuestReq = {
        firstName: data.first_name,
        lastName: data.last_name,
        gender: genderMap[data.gender as 0 | 1],
        idProofType: idProofTypeMap[data.id_proof_type as 0 | 1 | 2],
        idProofNumber: data.id_proof_number,
      email: data.email || "",
      phone: data.phone || "",
      address: data.address || "",
      guestType: data.guest_type || 'Regular'
    };

      await onSubmit(guestData as any);
      if (mode === 'create') {
        form.reset();
      }
    } catch (error) {
      console.error("GuestForm submission failed:", error);
    }
  };

  const isUpdate = mode === 'update';

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="first_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>First Name <span className="text-destructive">*</span></FormLabel>
                <FormControl>
                  <Input placeholder="Enter first name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="last_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Last Name <span className="text-destructive">*</span></FormLabel>
                <FormControl>
                  <Input placeholder="Enter last name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="gender"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Gender <span className="text-destructive">*</span></FormLabel>
                <Select onValueChange={(value) => field.onChange(Number(value))} value={String(field.value)}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {GENDER_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={String(option.value)}>
                        {option.label}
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
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="Enter email address"
                    {...field}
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
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Phone</FormLabel>
                <FormControl>
                  <Input placeholder="Enter phone number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="id_proof_type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>ID Proof Type <span className="text-destructive">*</span></FormLabel>
                <Select onValueChange={(value) => field.onChange(Number(value))} value={String(field.value)}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select ID proof type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {ID_PROOF_TYPES.map((type) => (
                      <SelectItem key={type.value} value={String(type.value)}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="id_proof_number"
            render={({ field }) => (
              <FormItem>
                <FormLabel>ID Proof Number <span className="text-destructive">*</span></FormLabel>
                <FormControl>
                  <Input placeholder="Enter ID proof number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Address</FormLabel>
                <FormControl>
                  <Input placeholder="Enter address" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {isUpdate && (
          <FormField
            control={form.control}
            name="guest_type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Guest Type</FormLabel>
                <Select onValueChange={(value) => field.onChange(value)} value={field.value || 'Regular'}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Regular">Regular</SelectItem>
                    <SelectItem value="VIP">VIP</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <Button
          type="submit"
          className="w-full"
          disabled={isLoading}
        >
          {isLoading
            ? isUpdate
              ? "Saving Changes..."
              : "Creating Guest..."
            : isUpdate
            ? "Save"
            : "Create Guest"}
        </Button>
      </form>
    </Form>
  );
};
