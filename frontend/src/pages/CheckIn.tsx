import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Search, User, Calendar, BedDouble, CreditCard, RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { reservationService } from "@/services/reservationService";
import { formatVNDShort } from "@/utils/formatCurrency";
import { ROUTES } from "@/constants/routes";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const CheckIn = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState<any | null>(null);
  const [showCheckInDialog, setShowCheckInDialog] = useState(false);
  const [deposit, setDeposit] = useState("");
  const [notes, setNotes] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Load all successful reservations on mount
  useEffect(() => {
    loadReservations();
  }, []);

  const loadReservations = async () => {
    try {
      setIsLoading(true);
      // Get all reservations with a large page size
      const response = await reservationService.getAll(1, 1000);
      // Filter for successful reservations (Reserved or Pending status)
      const successfulReservations = (response.items || []).filter(
        (r: any) => r.status === 'Reserved' || r.status === 'Pending'
      );
      setSearchResults(successfulReservations);
    } catch (error) {
      console.error("Error loading reservations:", error);
      toast.error("Failed to load reservations");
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
      // Filter for successful reservations only
      const successfulReservations = (response.items || []).filter(
        (r: any) => r.status === 'Reserved' || r.status === 'Pending'
      );
      setSearchResults(successfulReservations);
      
      if (successfulReservations.length === 0) {
        toast.info("No results found");
      }
    } catch (error) {
      console.error("Error searching:", error);
      toast.error("Failed to search");
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectReservation = (reservation: any) => {
    // Only allow check-in for Reserved or Pending reservations
    if (reservation.status !== 'Reserved' && reservation.status !== 'Pending') {
      toast.warning(`Cannot check-in with status: ${reservation.status}`);
      return;
    }
    setSelectedReservation(reservation);
    setShowCheckInDialog(true);
  };

  const handleCheckIn = async () => {
    if (!selectedReservation) return;

    try {
      setIsProcessing(true);
      const result = await reservationService.checkIn(selectedReservation.id, {
        deposit: parseFloat(deposit) || 0,
        notes: notes.trim() || undefined,
      });
      
      // Check payment status after check-in
      const updatedReservation = await reservationService.getById(selectedReservation.id);
      const paymentStatus = updatedReservation.paymentStatus || 'Unpaid';
      
      if (paymentStatus === 'Paid') {
        toast.success(`Check-in successful! Booking code: ${selectedReservation.bookingCode}. Payment already completed, no checkout needed.`);
      } else {
        toast.success(`Check-in successful! Booking code: ${selectedReservation.bookingCode}`);
      }
      
      setShowCheckInDialog(false);
      setSelectedReservation(null);
      setDeposit("");
      setNotes("");
      // Refresh the list
      loadReservations();
    } catch (error: any) {
      console.error("Error checking in:", error);
      toast.error(error.response?.data?.message || "Failed to check-in");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Check-in</h1>
        <p className="text-muted-foreground mt-2">
          List of successful reservations
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Successful Reservations</CardTitle>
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
            <CardTitle>Reservations ({searchResults.length})</CardTitle>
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
                          <Badge
                            variant={
                              reservation.status === 'Reserved' || reservation.status === 'Pending'
                                ? 'default'
                                : 'secondary'
                            }
                          >
                            {reservation.status}
                          </Badge>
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
                        Check-in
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
            <p className="text-muted-foreground">No reservations available for check-in</p>
          </CardContent>
        </Card>
      )}

      <Dialog open={showCheckInDialog} onOpenChange={setShowCheckInDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Check-in</DialogTitle>
          </DialogHeader>
          {selectedReservation && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Booking Code</Label>
                <div className="font-medium">{selectedReservation.bookingCode}</div>
              </div>
              <div className="space-y-2">
                <Label>Guest</Label>
                <div className="font-medium">{selectedReservation.guestName}</div>
              </div>
              <div className="space-y-2">
                <Label>Deposit (VND)</Label>
                <Input
                  type="number"
                  value={deposit}
                  onChange={(e) => setDeposit(e.target.value)}
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Notes (optional)"
                  rows={3}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCheckInDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleCheckIn} disabled={isProcessing}>
              {isProcessing ? "Processing..." : "Confirm Check-in"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CheckIn;

