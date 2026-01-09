import { useForm } from "react-hook-form";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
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
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon, X, Plus } from "lucide-react";
import type { GuestResponse } from "@/types/api/guest";
import type { ServiceResponse } from "@/types/api/service";
import type { Reservation } from "@/types/api/reservation";
import type { RoomResponse } from "@/types/api/room";
import { roomService } from "@/services/roomService";
import { guestService } from "@/services/guestService";
import { serviceService } from "@/services/serviceService";
import { toast } from "sonner";
import { formatVNDShort } from "@/utils/formatCurrency";

interface ReservationFormProps {
  onSubmit: (data: Reservation) => void;
  isLoading?: boolean;
}

export const ReservationForm = ({ onSubmit, isLoading }: ReservationFormProps) => {
  const navigate = useNavigate();
  const [selectedRooms, setSelectedRooms] = useState<RoomResponse[]>([]);
  const [selectedServices, setSelectedServices] = useState<Array<{ service: ServiceResponse; quantity: number }>>([]);
  const [rooms, setRooms] = useState<RoomResponse[]>([]);
  const [guests, setGuests] = useState<GuestResponse[]>([]);
  const [services, setServices] = useState<ServiceResponse[]>([]);
  const [isLoadingRooms, setIsLoadingRooms] = useState(true);
  const [isLoadingGuests, setIsLoadingGuests] = useState(true);
  const [isLoadingServices, setIsLoadingServices] = useState(true);

  const form = useForm<Reservation>({
    defaultValues: {
      guestId: "",  // Empty string instead of 0
      checkInDate: "",
      checkOutDate: "",
      rooms: [],
      services: [],
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoadingRooms(true);
        setIsLoadingGuests(true);
        setIsLoadingServices(true);
        
        const [roomsResponse, guestsResponse, servicesResponse] = await Promise.all([
          roomService.getAll(1, 100),  // Get up to 100 rooms
          guestService.getAll(1, 100),  // Get up to 100 guests
          serviceService.getAll(1, 100)  // Get up to 100 services
        ]);
        
        setRooms(roomsResponse.items);
        setGuests(guestsResponse.items);
        setServices(servicesResponse.items);
        
        // Debug logging
        console.log("Fetched services:", servicesResponse.items.length, servicesResponse.items);
      } catch (error) {
        toast.error("Failed to fetch data. Please try again.");
        console.error("Error fetching data:", error);
        // Set empty arrays on error to prevent UI issues
        setRooms([]);
        setGuests([]);
        setServices([]);
      } finally {
        setIsLoadingRooms(false);
        setIsLoadingGuests(false);
        setIsLoadingServices(false);
      }
    };

    fetchData();
  }, []);

  const handleAddRoom = (roomId: string) => {
    const room = rooms.find(r => r.id === roomId);  // id is already a string
    if (room && !selectedRooms.find(r => r.id === room.id)) {
      setSelectedRooms([...selectedRooms, room]);
      form.setValue('rooms', [
        ...form.getValues('rooms'),
        { roomId: roomId, pricePerNight: room.basePrice }  // roomId is already a string
      ]);
    }
  };

  const handleRemoveRoom = (roomId: string) => {  // Changed to string
    setSelectedRooms(selectedRooms.filter(room => room.id !== roomId));
    form.setValue('rooms', form.getValues('rooms').filter(room => room.roomId !== roomId));
  };

  const handleAddService = (serviceId: string) => {
    const service = services.find(s => s.id === serviceId);  // id is already a string
    if (service && !selectedServices.find(s => s.service.id === service.id)) {
      setSelectedServices([...selectedServices, { service, quantity: 1 }]);
      form.setValue('services', [
        ...form.getValues('services'),
        { serviceId: serviceId, quantity: 1, unitPrice: service.price }  // serviceId is already a string
      ]);
    }
  };

  const handleRemoveService = (serviceId: string) => {  // Changed to string
    setSelectedServices(selectedServices.filter(s => s.service.id !== serviceId));
    form.setValue('services', form.getValues('services').filter(s => s.serviceId !== serviceId));
  };

  const handleServiceQuantityChange = (serviceId: string, quantity: number) => {  // Changed to string
    setSelectedServices(selectedServices.map(s =>
      s.service.id === serviceId ? { ...s, quantity } : s
    ));
    form.setValue('services', form.getValues('services').map(s =>
      s.serviceId === serviceId ? { ...s, quantity } : s
    ));
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Guest Selection */}
        <FormField
          control={form.control}
          name="guestId"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-center justify-between">
                <FormLabel>Guest</FormLabel>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-auto p-0 text-xs text-muted-foreground hover:text-primary hover:bg-transparent"
                  onClick={() => navigate(ROUTES.ADD_GUEST)}
                >
                  <Plus className="mr-1 h-3 w-3" />
                  Add guest
                </Button>
              </div>
              <Select onValueChange={(value) => field.onChange(value)} value={field.value || ""}>
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={isLoadingGuests ? "Loading guests..." : "Select a guest"} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {guests.map((guest) => (
                    <SelectItem key={guest.id} value={guest.id}>
                      {guest.firstName} {guest.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Check-in Date */}
        <FormField
          control={form.control}
          name="checkInDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Check-in Date</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? (
                        format(new Date(field.value), "PPP")
                      ) : (
                        <span>Pick a date</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value ? new Date(field.value) : undefined}
                    onSelect={(date) => field.onChange(date?.toISOString().split('T')[0])}
                    disabled={(date) =>
                      date < new Date() || date > new Date(2025, 12, 31)
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Check-out Date */}
        <FormField
          control={form.control}
          name="checkOutDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Check-out Date</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? (
                        format(new Date(field.value), "PPP")
                      ) : (
                        <span>Pick a date</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value ? new Date(field.value) : undefined}
                    onSelect={(date) => field.onChange(date?.toISOString().split('T')[0])}
                    disabled={(date) =>
                      date < (form.getValues("checkInDate") ? new Date(form.getValues("checkInDate")) : new Date()) ||
                      date > new Date(2025, 12, 31)
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Room Selection */}
        <FormItem>
          <div className="flex items-center justify-between">
            <FormLabel>Rooms</FormLabel>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-auto p-0 text-xs text-muted-foreground hover:text-primary hover:bg-transparent"
              onClick={() => navigate(ROUTES.ADD_ROOM)}
            >
              <Plus className="mr-1 h-3 w-3" />
              Add room
            </Button>
          </div>
          <Select onValueChange={handleAddRoom} disabled={isLoadingRooms}>
            <FormControl>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={isLoadingRooms ? "Loading rooms..." : "Add room"} />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {rooms
                .filter(room => !selectedRooms.find(r => r.id === room.id))
                .map((room) => (
                  <SelectItem key={room.id} value={room.id}>
                    Room {room.roomNumber} - {room.roomTypeName} ({formatVNDShort(room.basePrice)}/đêm)
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
          {selectedRooms.map((room) => (
            <div
              key={room.id}
              className="flex items-center justify-between p-3 border rounded-lg bg-muted/50"
            >
              <div className="flex items-center gap-2">
                <span>Room {room.roomNumber} - {room.roomTypeName}</span>
                <span className="text-sm text-muted-foreground">
                  {formatVNDShort(room.basePrice)}/đêm
                </span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleRemoveRoom(room.id)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </FormItem>

        {/* Services Selection */}
        <FormItem>
          <div className="flex items-center justify-between">
            <FormLabel>Services</FormLabel>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-auto p-0 text-xs text-muted-foreground hover:text-primary hover:bg-transparent"
              onClick={() => navigate(ROUTES.ADD_SERVICE)}
            >
              <Plus className="mr-1 h-3 w-3" />
              Add service
            </Button>
          </div>
          <Select onValueChange={handleAddService} disabled={isLoadingServices}>
            <FormControl>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={isLoadingServices ? "Loading services..." : services.length === 0 ? "No services available" : "Add service"} />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {services.length === 0 ? (
                <div className="px-2 py-1.5 text-sm text-muted-foreground">
                  No services available
                </div>
              ) : (
                services
                  .filter(service => !selectedServices.find(s => s.service.id === service.id))
                  .map((service) => (
                    <SelectItem key={service.id} value={service.id}>
                      {service.name} ({formatVNDShort(service.price)}/đơn vị)
                    </SelectItem>
                  ))
              )}
            </SelectContent>
          </Select>
          {selectedServices.map(({ service, quantity }) => (
            <div
              key={service.id}
              className="flex items-center justify-between p-3 border rounded-lg bg-muted/50"
            >
              <div className="flex items-center gap-4">
                <span>{service.name}</span>
                <Input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => handleServiceQuantityChange(service.id, parseInt(e.target.value))}
                  className="w-20"
                />
                <span className="text-sm text-muted-foreground">
                  {formatVNDShort(service.price)}/đơn vị
                </span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleRemoveService(service.id)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </FormItem>

        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? "Creating Reservation..." : "Create Reservation"}
        </Button>
      </form>
    </Form>
  );
};
