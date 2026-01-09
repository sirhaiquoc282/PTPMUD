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
import { CalendarIcon, X, Plus, Search } from "lucide-react";
import type { GuestResponse } from "@/types/api/guest";
import type { ServiceResponse } from "@/types/api/service";
import type { Reservation } from "@/types/api/reservation";
import type { RoomResponse } from "@/types/api/room";
import type { RoomType } from "@/types/api/roomType";
import { roomService } from "@/services/roomService";
import { guestService } from "@/services/guestService";
import { serviceService } from "@/services/serviceService";
import { roomTypeService } from "@/services/roomTypeService";
import { toast } from "sonner";
import { formatVNDShort } from "@/utils/formatCurrency";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ReservationFormProps {
  onSubmit: (data: Reservation) => void;
  isLoading?: boolean;
}

// Step 1: Date and Guest Info
interface Step1Data {
  checkInDate: string;
  checkOutDate: string;
  numberOfGuests: number;
  roomTypeId: string;
}

export const ReservationFormNew = ({ onSubmit, isLoading }: ReservationFormProps) => {
  const navigate = useNavigate();
  
  // Form steps
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  
  // Step 1: Date, guests, room type
  const [step1Data, setStep1Data] = useState<Step1Data>({
    checkInDate: "",
    checkOutDate: "",
    numberOfGuests: 1,
    roomTypeId: "",
  });
  
  // Step 2: Available rooms
  const [availableRooms, setAvailableRooms] = useState<RoomResponse[]>([]);
  const [selectedRooms, setSelectedRooms] = useState<RoomResponse[]>([]);
  const [isLoadingRooms, setIsLoadingRooms] = useState(false);
  
  // Step 3: Guest info and services
  const [guests, setGuests] = useState<GuestResponse[]>([]);
  const [selectedServices, setSelectedServices] = useState<Array<{ service: ServiceResponse; quantity: number }>>([]);
  const [services, setServices] = useState<ServiceResponse[]>([]);
  const [isLoadingGuests, setIsLoadingGuests] = useState(true);
  const [isLoadingServices, setIsLoadingServices] = useState(true);
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [isLoadingRoomTypes, setIsLoadingRoomTypes] = useState(true);

  const form = useForm<Reservation>({
    defaultValues: {
      guestId: "",
      checkInDate: "",
      checkOutDate: "",
      rooms: [],
      services: [],
      status: 'Reserved',
    },
  });

  // Load room types and services on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoadingRoomTypes(true);
        setIsLoadingServices(true);
        
        const [roomTypesResponse, servicesResponse] = await Promise.all([
          roomTypeService.getAll(),
          serviceService.getAll(1, 100)
        ]);
        
        setRoomTypes(roomTypesResponse);
        setServices(servicesResponse.items);
      } catch (error) {
        toast.error("Failed to fetch data");
        console.error("Error fetching data:", error);
      } finally {
        setIsLoadingRoomTypes(false);
        setIsLoadingServices(false);
      }
    };

    fetchData();
  }, []);

  // Load guests when step 3 is reached
  useEffect(() => {
    if (currentStep === 3) {
      const fetchGuests = async () => {
        try {
          setIsLoadingGuests(true);
          const response = await guestService.getAll(1, 100);
          setGuests(response.items);
        } catch (error) {
          console.error("Error fetching guests:", error);
        } finally {
          setIsLoadingGuests(false);
        }
      };
      fetchGuests();
    }
  }, [currentStep]);

  // Check available rooms when step 1 data is complete
  const handleSearchRooms = async () => {
    if (!step1Data.checkInDate || !step1Data.checkOutDate || !step1Data.roomTypeId) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      setIsLoadingRooms(true);
      const response = await roomService.getAvailableRooms(
        step1Data.checkInDate,
        step1Data.checkOutDate,
        step1Data.roomTypeId,
        step1Data.numberOfGuests
      );

      if (response.items.length === 0) {
        toast.warning("No rooms available for this time period");
        // Suggest alternative dates (next 3 days)
        const checkIn = new Date(step1Data.checkInDate);
        const checkOut = new Date(step1Data.checkOutDate);
        const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
        
        const suggestions = [];
        for (let i = 1; i <= 3; i++) {
          const newCheckIn = new Date(checkIn);
          newCheckIn.setDate(newCheckIn.getDate() + i);
          const newCheckOut = new Date(newCheckIn);
          newCheckOut.setDate(newCheckOut.getDate() + nights);
          suggestions.push({
            checkIn: newCheckIn.toISOString().split('T')[0],
            checkOut: newCheckOut.toISOString().split('T')[0],
          });
        }
        
        toast.info(
          `Suggestion: Try dates ${suggestions.map(s => new Date(s.checkIn).toLocaleDateString('en-US')).join(', ')}`,
          { duration: 5000 }
        );
      } else {
        setAvailableRooms(response.items);
        setCurrentStep(2);
      }
    } catch (error) {
      toast.error("Failed to search rooms");
      console.error("Error searching rooms:", error);
    } finally {
      setIsLoadingRooms(false);
    }
  };

  const handleAddRoom = (room: RoomResponse) => {
    if (!selectedRooms.find(r => r.id === room.id)) {
      setSelectedRooms([...selectedRooms, room]);
    }
  };

  const handleRemoveRoom = (roomId: string) => {
    setSelectedRooms(selectedRooms.filter(room => room.id !== roomId));
  };

  const handleContinueToGuestInfo = () => {
    if (selectedRooms.length === 0) {
      toast.error("Please select at least one room");
      return;
    }

    // Update form with selected rooms
    form.setValue('checkInDate', step1Data.checkInDate);
    form.setValue('checkOutDate', step1Data.checkOutDate);
    form.setValue('rooms', selectedRooms.map(room => ({
      roomId: room.id,
      pricePerNight: room.basePrice
    })));
    form.setValue('status', 'Reserved');

    setCurrentStep(3);
  };

  const handleAddService = (serviceId: string) => {
    const service = services.find(s => s.id === serviceId);
    if (service && !selectedServices.find(s => s.service.id === service.id)) {
      setSelectedServices([...selectedServices, { service, quantity: 1 }]);
      form.setValue('services', [
        ...form.getValues('services'),
        { serviceId: serviceId, quantity: 1, unitPrice: service.price }
      ]);
    }
  };

  const handleRemoveService = (serviceId: string) => {
    setSelectedServices(selectedServices.filter(s => s.service.id !== serviceId));
    form.setValue('services', form.getValues('services').filter(s => s.serviceId !== serviceId));
  };

  const handleServiceQuantityChange = (serviceId: string, quantity: number) => {
    setSelectedServices(selectedServices.map(s =>
      s.service.id === serviceId ? { ...s, quantity } : s
    ));
    form.setValue('services', form.getValues('services').map(s =>
      s.serviceId === serviceId ? { ...s, quantity } : s
    ));
  };

  const handleSubmit = (data: Reservation) => {
    if (!data.guestId) {
      toast.error("Please select a guest");
      return;
    }
    onSubmit(data);
  };

  // Step 1: Date, Number of Guests, Room Type
  if (currentStep === 1) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Step 1: Reservation Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Check-in Date <span className="text-destructive">*</span>
              </label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full pl-3 text-left font-normal",
                      !step1Data.checkInDate && "text-muted-foreground"
                    )}
                  >
                    {step1Data.checkInDate ? (
                      format(new Date(step1Data.checkInDate), "dd/MM/yyyy")
                    ) : (
                      <span>Select date</span>
                    )}
                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={step1Data.checkInDate ? new Date(step1Data.checkInDate) : undefined}
                    onSelect={(date) => setStep1Data({ ...step1Data, checkInDate: date?.toISOString().split('T')[0] || "" })}
                    disabled={(date) => date < new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Check-out Date <span className="text-destructive">*</span>
              </label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full pl-3 text-left font-normal",
                      !step1Data.checkOutDate && "text-muted-foreground"
                    )}
                  >
                    {step1Data.checkOutDate ? (
                      format(new Date(step1Data.checkOutDate), "dd/MM/yyyy")
                    ) : (
                      <span>Select date</span>
                    )}
                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={step1Data.checkOutDate ? new Date(step1Data.checkOutDate) : undefined}
                    onSelect={(date) => setStep1Data({ ...step1Data, checkOutDate: date?.toISOString().split('T')[0] || "" })}
                    disabled={(date) =>
                      date < (step1Data.checkInDate ? new Date(step1Data.checkInDate) : new Date())
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Number of Guests <span className="text-destructive">*</span>
              </label>
              <Input
                type="number"
                min="1"
                max="20"
                value={step1Data.numberOfGuests}
                onChange={(e) => setStep1Data({ ...step1Data, numberOfGuests: parseInt(e.target.value) || 1 })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Room Type <span className="text-destructive">*</span>
              </label>
              <Select
                value={step1Data.roomTypeId}
                onValueChange={(value) => setStep1Data({ ...step1Data, roomTypeId: value })}
                disabled={isLoadingRoomTypes}
              >
                <SelectTrigger>
                  <SelectValue placeholder={isLoadingRoomTypes ? "Loading..." : "Select room type"} />
                </SelectTrigger>
                <SelectContent>
                  {roomTypes.map((type) => (
                    <SelectItem key={type.id} value={type.id}>
                      {type.name} - Capacity: {type.capacity} guests
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            type="button"
            onClick={handleSearchRooms}
            disabled={isLoadingRooms || !step1Data.checkInDate || !step1Data.checkOutDate || !step1Data.roomTypeId}
            className="w-full"
          >
            <Search className="mr-2 h-4 w-4" />
            {isLoadingRooms ? "Searching..." : "Search Available Rooms"}
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Step 2: Select Rooms
  if (currentStep === 2) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Step 2: Select Rooms</CardTitle>
          <p className="text-sm text-muted-foreground">
            Available Rooms ({availableRooms.length})
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {availableRooms.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No rooms available
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {availableRooms.map((room) => {
                const isSelected = selectedRooms.find(r => r.id === room.id);
                return (
                  <Card
                    key={room.id}
                    className={cn(
                      "cursor-pointer transition-all",
                      isSelected ? "border-primary bg-primary/5" : "hover:border-primary/50"
                    )}
                    onClick={() => isSelected ? handleRemoveRoom(room.id) : handleAddRoom(room)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold">Room {room.roomNumber}</h3>
                          <p className="text-sm text-muted-foreground">{room.roomTypeName}</p>
                          <p className="text-sm text-muted-foreground">
                            Floor: {room.floor} • Capacity: {room.capacity}
                          </p>
                          <p className="text-sm font-medium mt-2">{formatVNDShort(room.basePrice)}/night</p>
                        </div>
                        {isSelected && (
                          <Badge variant="default">Selected</Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          {selectedRooms.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-medium">Selected Rooms ({selectedRooms.length}):</h3>
              <div className="space-y-2">
                {selectedRooms.map((room) => (
                  <div key={room.id} className="flex items-center justify-between p-3 border rounded-lg bg-muted/50">
                    <span>Room {room.roomNumber} - {room.roomTypeName}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveRoom(room.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCurrentStep(1)}
              className="flex-1"
            >
              Back
            </Button>
            <Button
              type="button"
              onClick={handleContinueToGuestInfo}
              disabled={selectedRooms.length === 0}
              className="flex-1"
            >
              Continue
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Step 3: Guest Info and Services
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Step 3: Guest Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="guestId"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between">
                    <FormLabel>Guest <span className="text-destructive">*</span></FormLabel>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 text-xs text-muted-foreground hover:text-primary hover:bg-transparent"
                      onClick={() => navigate(ROUTES.ADD_GUEST)}
                    >
                      <Plus className="mr-1 h-3 w-3" />
                      Add Guest
                    </Button>
                  </div>
                  <Select onValueChange={(value) => field.onChange(value)} value={field.value || ""} disabled={isLoadingGuests}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder={isLoadingGuests ? "Loading..." : "Select guest"} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {guests.map((guest) => (
                        <SelectItem key={guest.id} value={guest.id}>
                          {guest.firstName} {guest.lastName} - {guest.phone || guest.email}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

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
                  Add Service
                </Button>
              </div>
              <Select onValueChange={handleAddService} disabled={isLoadingServices}>
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={isLoadingServices ? "Loading..." : services.length === 0 ? "No services available" : "Add service"} />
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
                          {service.name} ({formatVNDShort(service.price)}/unit)
                        </SelectItem>
                      ))
                  )}
                </SelectContent>
              </Select>
              {selectedServices.map(({ service, quantity }) => (
                <div
                  key={service.id}
                  className="flex items-center justify-between p-3 border rounded-lg bg-muted/50 mt-2"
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
                      {formatVNDShort(service.price)}/unit
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveService(service.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </FormItem>
          </CardContent>
        </Card>

        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setCurrentStep(2)}
            className="flex-1"
          >
            Back
          </Button>
          <Button type="submit" className="flex-1" disabled={isLoading}>
            {isLoading ? "Creating..." : "Confirm Reservation"}
          </Button>
        </div>
      </form>
    </Form>
  );
};

