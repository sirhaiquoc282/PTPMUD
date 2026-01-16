import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import type { ReservationResponse } from "@/types/api/reservation";
import { reservationService } from "@/services/reservationService";
import { serviceService } from "@/services/serviceService";
import type { ServiceResponse } from "@/types/api/service";
import { ROUTES } from "@/constants/routes";
import { Button } from "@/components/ui/button";
import { Calendar, User2, BedDouble, Trash, Plus, CreditCard } from "lucide-react";
import { CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { DeleteConfirmationDialog } from "@/components/Dialog/DeleteConfirmationDialog";
import SingleItemLayout from "@/layouts/SingleItemLayout";
import LoadingSpinner from "@/components/Loader/LoadingSpinner";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatVNDShort } from "@/utils/formatCurrency";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

const statusStyles: Record<string, { color: string; bg: string }> = {
  'Pending': { color: 'text-yellow-600', bg: 'border-yellow-600/20' },
  'Reserved': { color: 'text-blue-600', bg: 'border-blue-600/20' },
  'CheckedIn': { color: 'text-green-600', bg: 'border-green-600/20' },
  'CheckedOut': { color: 'text-purple-600', bg: 'border-purple-600/20' },
  'Cancelled': { color: 'text-red-600', bg: 'border-red-600/20' },
};

const ReservationDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [reservation, setReservation] = useState<ReservationResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showAddServiceDialog, setShowAddServiceDialog] = useState(false);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [services, setServices] = useState<ServiceResponse[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [serviceQuantity, setServiceQuantity] = useState(1);
  const [isAddingService, setIsAddingService] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  const reservationStatuses: Array<'Pending' | 'Reserved' | 'CheckedIn' | 'CheckedOut' | 'Cancelled'> = [
    'Pending',
    'Reserved',
    'CheckedIn',
    'CheckedOut',
    'Cancelled'
  ];

  useEffect(() => {
    const fetchReservation = async () => {
      if (!id) return;
      
      try {
        setIsLoading(true);
        const data = await reservationService.getById(id);  // id is already a string (ObjectID)
        setReservation(data);
      } catch (error) {
        console.error('Failed to fetch reservation:', error);
        navigate(ROUTES.RESERVATIONS);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReservation();
  }, [id, navigate]);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await serviceService.getAll(1, 100);
        setServices(response.items);
      } catch (error) {
        console.error('Failed to fetch services:', error);
      }
    };

    if (showAddServiceDialog) {
      fetchServices();
    }
  }, [showAddServiceDialog]);

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await reservationService.delete(id!);  // id is already a string (ObjectID)
      toast.success('Reservation deleted successfully');
      navigate(ROUTES.RESERVATIONS);
    } catch (error) {
      console.error('Failed to delete reservation:', error);
      toast.error('Failed to delete reservation');
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!id || !reservation) return;

    try {
      setIsUpdatingStatus(true);
      const response = await reservationService.updateStatus(id, newStatus);
      setReservation(response.data);
      toast.success('Reservation status updated successfully');
    } catch (error) {
      console.error('Failed to update reservation status:', error);
      toast.error('Failed to update reservation status');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleAddService = async () => {
    if (!id || !selectedServiceId || serviceQuantity < 1) {
      toast.error("Please select service and quantity");
      return;
    }

    try {
      setIsAddingService(true);
      const updated = await reservationService.addService(id, selectedServiceId, serviceQuantity);
      setReservation(updated);
      setShowAddServiceDialog(false);
      setSelectedServiceId("");
      setServiceQuantity(1);
      toast.success("Service added successfully");
    } catch (error: any) {
      console.error('Failed to add service:', error);
      toast.error(error.response?.data?.message || "Failed to add service");
    } finally {
      setIsAddingService(false);
    }
  };

  const handleProcessPayment = async () => {
    if (!id || !paymentMethod || !paymentAmount) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      setIsProcessingPayment(true);
      await reservationService.processPayment(id, parseFloat(paymentAmount), paymentMethod);
      const updated = await reservationService.getById(id);
      setReservation(updated);
      setShowPaymentDialog(false);
      setPaymentAmount("");
      setPaymentMethod("");
      toast.success("Payment processed successfully");
    } catch (error: any) {
      console.error('Failed to process payment:', error);
      toast.error(error.response?.data?.message || "Failed to process payment");
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (isLoading || !reservation) {
    return <LoadingSpinner />;
  }

  const actionButtons = (
    <div className="flex gap-2">
      {reservation?.status === 'CheckedIn' && (
        <>
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => setShowAddServiceDialog(true)}
          >
            <Plus className="h-4 w-4" />
            Add Service
          </Button>
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => setShowPaymentDialog(true)}
          >
            <CreditCard className="h-4 w-4" />
            Process Payment
          </Button>
        </>
      )}
      <Button
        variant="destructive"
        className="gap-2"
        onClick={() => setShowDeleteDialog(true)}
        disabled={isDeleting}
      >
        <Trash className="h-4 w-4" />
        Delete
      </Button>
    </div>
  );

  const reservationOverview = (
    <>
      <CardTitle className="flex items-center gap-2">
        <Calendar className="h-5 w-5" />
        {reservation.bookingCode ? `Booking ${reservation.bookingCode}` : `Reservation #${reservation.id.substring(0, 8)}`}
      </CardTitle>
      <CardDescription className="flex items-center gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Select
            value={reservation.status || 'Pending'}
            onValueChange={handleStatusChange}
            disabled={isUpdatingStatus}
          >
            <SelectTrigger className="w-[140px] h-7">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {reservationStatuses.map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <span className="mx-2">•</span>
        Tổng: {formatVNDShort(reservation.totalCost)}
      </CardDescription>
    </>
  );

  return (
    <>
      <SingleItemLayout
        title="Reservation Details"
        description="View reservation information"
        backHref={ROUTES.RESERVATIONS}
        onBackClick={() => navigate(ROUTES.RESERVATIONS)}
        actionButton={actionButtons}
        overview={reservationOverview}
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-muted-foreground">Guest</h3>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <User2 className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">
                    {reservation.guestName || `Guest #${reservation.guestId}`}
                  </span>
                </div>
                {reservation.guestPhone && (
                  <span className="text-sm text-muted-foreground ml-6">
                    {reservation.guestPhone}
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-medium text-muted-foreground">Check-in Date</h3>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>{formatDate(reservation.checkInDate)}</span>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-medium text-muted-foreground">Check-out Date</h3>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>{formatDate(reservation.checkOutDate)}</span>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-medium text-muted-foreground">Reservation Date</h3>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>{formatDate(reservation.reservationDate)}</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <BedDouble className="h-5 w-5" />
              Rooms ({reservation.rooms.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reservation.rooms.map((room, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">
                        {room.roomNumber ? `Room ${room.roomNumber}` : `Room #${room.roomId.substring(0, 8)}`}
                      </span>
                      <span className="text-muted-foreground">{formatVNDShort(room.pricePerNight)}/night</span>
                    </div>
                    {room.branchName && (
                      <div className="text-sm text-muted-foreground">
                        Branch: {room.branchName}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {reservation.services && reservation.services.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Services ({reservation.services.length})</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reservation.services.map((service, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">
                          {service.serviceName || `Service #${service.serviceId.substring(0, 8)}`}
                        </span>
                        <span className="text-muted-foreground">
                          {service.quantity} × {formatVNDShort(service.unitPrice)} = {formatVNDShort(service.quantity * service.unitPrice)}
                        </span>
                      </div>
                      {service.status && (
                        <Badge variant={service.status === 'Active' ? 'default' : 'secondary'} className="mt-2">
                          {service.status}
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {reservation.deposit !== undefined && (
            <div className="space-y-2 border-t pt-4">
              <div className="flex justify-between">
                <span className="font-medium">Deposit</span>
                <span>{formatVNDShort(reservation.deposit || 0)}</span>
              </div>
              {reservation.paymentStatus && (
                <div className="flex justify-between">
                  <span className="font-medium">Payment Status</span>
                  <Badge variant={reservation.paymentStatus === 'Paid' ? 'default' : 'destructive'}>
                    {reservation.paymentStatus}
                  </Badge>
                </div>
              )}
            </div>
          )}
        </div>
      </SingleItemLayout>

      {/* Add Service Dialog */}
      <Dialog open={showAddServiceDialog} onOpenChange={setShowAddServiceDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Service</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Service *</Label>
              <Select value={selectedServiceId} onValueChange={setSelectedServiceId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select service" />
                </SelectTrigger>
                <SelectContent>
                  {services.map((service) => (
                    <SelectItem key={service.id} value={service.id}>
                      {service.name} - {formatVNDShort(service.price)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Quantity *</Label>
              <Input
                type="number"
                min="1"
                value={serviceQuantity}
                onChange={(e) => setServiceQuantity(parseInt(e.target.value) || 1)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddServiceDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddService} disabled={isAddingService || !selectedServiceId}>
              {isAddingService ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payment Dialog */}
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Process Payment</DialogTitle>
          </DialogHeader>
          {reservation && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Total Cost</Label>
                <div className="font-medium text-lg">{formatVNDShort(reservation.totalCost)}</div>
              </div>
              <div className="space-y-2">
                <Label>Deposit</Label>
                <div className="font-medium">{formatVNDShort(reservation.deposit || 0)}</div>
              </div>
              <div className="space-y-2">
                <Label>Remaining Amount</Label>
                <div className="font-medium text-lg text-destructive">
                  {formatVNDShort(reservation.totalCost - (reservation.deposit || 0))}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Payment Amount (VND) *</Label>
                <Input
                  type="number"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label>Payment Method *</Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select payment method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cash">Cash</SelectItem>
                    <SelectItem value="Card">Card</SelectItem>
                    <SelectItem value="Transfer">Transfer</SelectItem>
                    <SelectItem value="EWallet">E-Wallet</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPaymentDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleProcessPayment} disabled={isProcessingPayment || !paymentMethod || !paymentAmount}>
              {isProcessingPayment ? "Processing..." : "Confirm Payment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DeleteConfirmationDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete Reservation"
        description="Are you sure you want to delete this reservation? This action cannot be undone."
        isDeleting={isDeleting}
      />
    </>
  );
};

export default ReservationDetails;

