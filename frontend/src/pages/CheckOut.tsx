import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Search, User, Calendar, BedDouble, CreditCard, Receipt, Download, RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { reservationService } from "@/services/reservationService";
import { formatVNDShort } from "@/utils/formatCurrency";
import { ROUTES } from "@/constants/routes";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { exportInvoiceToPDF } from "@/utils/exportInvoice";

const CheckOut = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState<any | null>(null);
  const [showCheckOutDialog, setShowCheckOutDialog] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [checkOutResult, setCheckOutResult] = useState<any | null>(null);
  const [showInvoice, setShowInvoice] = useState(false);
  const [reservationDetails, setReservationDetails] = useState<any | null>(null);

  // Load all checked-in reservations that haven't been fully paid on mount
  useEffect(() => {
    loadReservations();
  }, []);

  const loadReservations = async () => {
    try {
      setIsLoading(true);
      // Get all reservations with a large page size
      const response = await reservationService.getAll(1, 1000);
      // Filter for CheckedIn reservations that haven't been fully paid
      const unpaidCheckedInReservations = (response.items || []).filter(
        (r: any) => r.status === 'CheckedIn' && (r.paymentStatus !== 'Paid')
      );
      setSearchResults(unpaidCheckedInReservations);
    } catch (error) {
      console.error("Error loading reservations:", error);
      toast.error("Failed to load list");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      // If search is empty, reload all reservations
      loadReservations();
      return;
    }

    try {
      setIsSearching(true);
      const response = await reservationService.search(searchQuery);
      // Filter only CheckedIn reservations that haven't been fully paid
      const unpaidCheckedInReservations = (response.items || []).filter(
        (r: any) => r.status === 'CheckedIn' && (r.paymentStatus !== 'Paid')
      );
      setSearchResults(unpaidCheckedInReservations);
      
      if (unpaidCheckedInReservations.length === 0) {
        toast.info("No reservations found");
      }
    } catch (error) {
      console.error("Error searching:", error);
      toast.error("Failed to search");
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectReservation = async (reservation: any) => {
    if (reservation.status !== 'CheckedIn') {
      toast.warning("Can only checkout checked-in reservations");
      return;
    }
    try {
      // Fetch full reservation details to get all rooms and services
      const details = await reservationService.getById(reservation.id);
      setReservationDetails(details);
      setSelectedReservation(reservation);
      setShowCheckOutDialog(true);
      
      // Calculate remaining amount
      const deposit = reservation.deposit || 0;
      const totalCost = reservation.totalCost || 0;
      const remaining = totalCost - deposit;
      setPaymentAmount(remaining > 0 ? remaining.toString() : "0");
    } catch (error) {
      console.error("Error fetching reservation details:", error);
      toast.error("Failed to load reservation details");
    }
  };

  const handleProcessPayment = async () => {
    if (!selectedReservation || !paymentMethod || !paymentAmount) {
      toast.error("Please fill in all payment information");
      return;
    }

    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount < 0) {
      toast.error("Please enter a valid payment amount");
      return;
    }

    try {
      setIsProcessingPayment(true);
      // Process payment first
      await reservationService.processPayment(selectedReservation.id, amount, paymentMethod);
      toast.success("Payment processed successfully");
      
      // Refresh reservation details
      const updated = await reservationService.getById(selectedReservation.id);
      setReservationDetails(updated);
      setSelectedReservation(updated);
      
      // Update payment amount to remaining balance
      const deposit = updated.deposit || 0;
      const totalCost = updated.totalCost || 0;
      const remaining = totalCost - deposit;
      setPaymentAmount(remaining > 0 ? remaining.toString() : "0");
    } catch (error: any) {
      console.error("Error processing payment:", error);
      toast.error(error.response?.data?.message || "Failed to process payment");
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handleCheckOut = async () => {
    if (!selectedReservation || !paymentMethod) {
      toast.error("Please select payment method");
      return;
    }

    // Check if there's outstanding balance
    const deposit = selectedReservation.deposit || 0;
    const totalCost = selectedReservation.totalCost || 0;
    const remaining = totalCost - deposit;

    if (remaining > 0) {
      const shouldProceed = window.confirm(
        `There is an outstanding balance of ${formatVNDShort(remaining)}. ` +
        `Do you want to proceed with check-out? The guest can pay later.`
      );
      if (!shouldProceed) {
        return;
      }
    }

    try {
      setIsProcessing(true);
      const result = await reservationService.checkOut(selectedReservation.id, paymentMethod);
      setCheckOutResult(result);
      setShowCheckOutDialog(false);
      setShowInvoice(true);
      toast.success("Check-out successful!");
      loadReservations(); // Refresh results
    } catch (error: any) {
      console.error("Error checking out:", error);
      toast.error(error.response?.data?.message || "Failed to check-out");
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePrintInvoice = () => {
    if (checkOutResult) {
      exportInvoiceToPDF({
        bookingCode: checkOutResult.bookingCode,
        guestName: checkOutResult.guestName || 'N/A',
        guestPhone: checkOutResult.guestPhone,
        checkInDate: checkOutResult.checkInDate,
        checkOutDate: checkOutResult.checkOutDate,
        paymentMethod: checkOutResult.paymentMethod || 'N/A',
        rooms: checkOutResult.rooms || [],
        services: checkOutResult.services || [],
        totalCost: checkOutResult.totalCost || 0,
        deposit: checkOutResult.deposit || 0,
        finalAmount: checkOutResult.finalAmount || 0,
      });
    }
  };

  const calculateNights = (checkIn: string, checkOut: string) => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Check-out</h1>
        <p className="text-muted-foreground mt-2">
          List of checked-in guests with incomplete payment
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Checked-in Guests</CardTitle>
              <CardDescription>
                Search by booking code, guest name or phone number (optional)
              </CardDescription>
            </div>
            <Button variant="outline" onClick={loadReservations} disabled={isLoading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="Search by booking code, guest name or phone number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <Button onClick={handleSearch} disabled={isSearching}>
              <Search className="h-4 w-4 mr-2" />
              {isSearching ? "Searching..." : "Search"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-muted-foreground">Loading list...</p>
          </CardContent>
        </Card>
      ) : searchResults.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Guest List ({searchResults.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {searchResults.map((reservation) => (
                <Card
                  key={reservation.id}
                  className="cursor-pointer hover:border-primary transition-colors"
                  onClick={() => handleSelectReservation(reservation)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{reservation.bookingCode}</Badge>
                          <Badge variant="default">{reservation.status}</Badge>
                          {reservation.paymentStatus && (
                            <Badge variant={reservation.paymentStatus === 'Paid' ? 'default' : 'secondary'}>
                              {reservation.paymentStatus === 'Paid' ? 'Paid' : 
                               reservation.paymentStatus === 'Partial' ? 'Partially Paid' : 'Unpaid'}
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">{reservation.guestName}</span>
                          {reservation.guestPhone && (
                            <span className="text-muted-foreground">• {reservation.guestPhone}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span>
                              {new Date(reservation.checkInDate).toLocaleDateString('en-US')} - {new Date(reservation.checkOutDate).toLocaleDateString('en-US')}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <BedDouble className="h-4 w-4" />
                            <span>{reservation.rooms.length} rooms</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 text-sm font-medium">
                          <CreditCard className="h-4 w-4 text-muted-foreground" />
                          <span>{formatVNDShort(reservation.totalCost)}</span>
                        </div>
                      </div>
                      <Button variant="default">
                        Check-out
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-muted-foreground">No guests need checkout</p>
          </CardContent>
        </Card>
      )}

      <Dialog open={showCheckOutDialog} onOpenChange={setShowCheckOutDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Check-out</DialogTitle>
          </DialogHeader>
          {selectedReservation && (
            <div className="space-y-6">
              {/* Reservation Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Booking Code</Label>
                  <div className="font-medium">{selectedReservation.bookingCode}</div>
                </div>
                <div>
                  <Label>Guest</Label>
                  <div className="font-medium">{selectedReservation.guestName}</div>
                </div>
                <div>
                  <Label>Check-in Date</Label>
                  <div className="text-sm">{new Date(selectedReservation.checkInDate).toLocaleDateString('en-US')}</div>
                </div>
                <div>
                  <Label>Check-out Date</Label>
                  <div className="text-sm">{new Date(selectedReservation.checkOutDate).toLocaleDateString('en-US')}</div>
                </div>
              </div>

              <Separator />

              {/* Invoice Details */}
              {reservationDetails && (
                <div className="space-y-4">
                  <h3 className="font-semibold">Invoice Details</h3>
                  
                  {/* Rooms */}
                  {reservationDetails.rooms && reservationDetails.rooms.length > 0 && (
                    <div>
                      <Label className="text-sm font-medium mb-2 block">Rooms</Label>
                      <div className="space-y-2">
                        {reservationDetails.rooms.map((room: any, index: number) => {
                          const nights = calculateNights(selectedReservation.checkInDate, selectedReservation.checkOutDate);
                          const roomTotal = (room.pricePerNight || 0) * nights;
                          return (
                            <div key={index} className="flex justify-between text-sm border-b pb-1">
                              <span>Room {room.roomNumber || `#${room.roomId.substring(0, 8)}`} - {nights} nights @ {formatVNDShort(room.pricePerNight || 0)}/night</span>
                              <span className="font-medium">{formatVNDShort(roomTotal)}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Services */}
                  {reservationDetails.services && reservationDetails.services.length > 0 && (
                    <div>
                      <Label className="text-sm font-medium mb-2 block">Services</Label>
                      <div className="space-y-2">
                        {reservationDetails.services
                          .filter((s: any) => (s.status || 'Active') === 'Active')
                          .map((service: any, index: number) => (
                            <div key={index} className="flex justify-between text-sm border-b pb-1">
                              <span>{service.serviceName || `Service #${service.serviceId.substring(0, 8)}`} x {service.quantity} @ {formatVNDShort(service.unitPrice || 0)}/unit</span>
                              <span className="font-medium">{formatVNDShort((service.unitPrice || 0) * service.quantity)}</span>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  <Separator />

                  {/* Summary */}
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <Label>Total Cost</Label>
                      <div className="font-medium text-lg">{formatVNDShort(selectedReservation.totalCost || 0)}</div>
                    </div>
                    <div className="flex justify-between">
                      <Label>Deposit Paid</Label>
                      <div className="font-medium">{formatVNDShort(selectedReservation.deposit || 0)}</div>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-lg font-bold">
                      <Label>Remaining Amount</Label>
                      <div className={((selectedReservation.totalCost || 0) - (selectedReservation.deposit || 0)) > 0 ? "text-destructive" : "text-green-600"}>
                        {formatVNDShort((selectedReservation.totalCost || 0) - (selectedReservation.deposit || 0))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <Separator />

              {/* Payment Section */}
              <div className="space-y-4">
                <h3 className="font-semibold">Payment</h3>
                
                <div className="space-y-2">
                  <Label>Payment Amount (VND) *</Label>
                  <Input
                    type="number"
                    value={paymentAmount}
                    onChange={(e) => {
                      const value = e.target.value;
                      const deposit = selectedReservation.deposit || 0;
                      const totalCost = selectedReservation.totalCost || 0;
                      const maxAmount = totalCost - deposit;
                      if (value === "" || parseFloat(value) <= maxAmount) {
                        setPaymentAmount(value);
                      }
                    }}
                    placeholder="0"
                    min="0"
                    max={(selectedReservation.totalCost || 0) - (selectedReservation.deposit || 0)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Maximum: {formatVNDShort((selectedReservation.totalCost || 0) - (selectedReservation.deposit || 0))}
                  </p>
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

                {/* Payment Button */}
                {parseFloat(paymentAmount || "0") > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleProcessPayment}
                    disabled={isProcessingPayment || !paymentMethod}
                    className="w-full"
                  >
                    {isProcessingPayment ? "Processing Payment..." : "Process Payment"}
                  </Button>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowCheckOutDialog(false);
              setPaymentAmount("");
              setPaymentMethod("");
              setReservationDetails(null);
            }}>
              Cancel
            </Button>
            <Button onClick={handleCheckOut} disabled={isProcessing || !paymentMethod}>
              {isProcessing ? "Processing..." : "Confirm Check-out"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showInvoice} onOpenChange={setShowInvoice}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>Invoice</span>
              <Button variant="outline" size="sm" onClick={handlePrintInvoice}>
                <Download className="h-4 w-4 mr-2" />
                Print
              </Button>
            </DialogTitle>
          </DialogHeader>
          {checkOutResult && (
            <div className="space-y-4 print:block">
              <div className="border-b pb-4">
                <h2 className="text-2xl font-bold">PAYMENT INVOICE</h2>
                <p className="text-muted-foreground">Booking Code: {checkOutResult.bookingCode}</p>
                <p className="text-muted-foreground">Date: {new Date().toLocaleDateString('en-US')}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Guest</Label>
                  <p className="font-medium">{checkOutResult.guestName || "N/A"}</p>
                  {checkOutResult.guestPhone && (
                    <p className="text-sm text-muted-foreground">{checkOutResult.guestPhone}</p>
                  )}
                </div>
                <div>
                  <Label className="text-sm font-medium">Payment Method</Label>
                  <p>{checkOutResult.paymentMethod || "N/A"}</p>
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold mb-2">Rooms</h3>
                <div className="space-y-2">
                  {checkOutResult.rooms?.map((room: any, index: number) => {
                    const nights = calculateNights(checkOutResult.checkInDate, checkOutResult.checkOutDate);
                    const roomTotal = room.pricePerNight * nights;
                    const roomDisplay = room.roomNumber || (room.roomId ? `#${room.roomId.substring(0, 8)}` : 'N/A');
                    return (
                      <div key={index} className="flex justify-between text-sm">
                        <div>
                          <span>Room {roomDisplay} - {nights} nights</span>
                          {room.branchName && (
                            <span className="text-muted-foreground ml-2">({room.branchName})</span>
                          )}
                        </div>
                        <span>{formatVNDShort(roomTotal)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {checkOutResult.services && checkOutResult.services.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-2">Services</h3>
                  <div className="space-y-2">
                    {checkOutResult.services
                      .filter((s: any) => (s.status || 'Active') === 'Active')
                      .map((service: any, index: number) => {
                        const serviceName = service.serviceName || (service.serviceId ? `Service #${service.serviceId.substring(0, 8)}` : 'N/A');
                        return (
                          <div key={index} className="flex justify-between text-sm">
                            <span>{serviceName} x {service.quantity}</span>
                            <span>{formatVNDShort(service.unitPrice * service.quantity)}</span>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              <Separator />

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatVNDShort(checkOutResult.totalCost || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Deposit</span>
                  <span>-{formatVNDShort(checkOutResult.deposit || 0)}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>{formatVNDShort(checkOutResult.finalAmount || 0)}</span>
                </div>
              </div>

              <div className="pt-4 border-t">
                <p className="text-sm text-muted-foreground text-center">
                  Thank you for using our service!
                </p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => {
              setShowInvoice(false);
              setCheckOutResult(null);
            }}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CheckOut;

