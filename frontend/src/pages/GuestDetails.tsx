import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import type { GuestResponse, Guest, UpdateGuestResponse } from "@/types/api/guest";
import { guestService } from "@/services/guestService";
import { ROUTES } from "@/constants/routes";
import { Button } from "@/components/ui/button";
import { User, Mail, Trash, Crown, Calendar, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { DeleteConfirmationDialog } from "@/components/Dialog/DeleteConfirmationDialog";
import SingleItemLayout from "@/layouts/SingleItemLayout";
import { GuestForm } from "@/components/guests/GuestForm";
import type { GuestFormValues } from "@/schemas/guestSchema";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatVNDShort } from "@/utils/formatCurrency";
import axiosInstance from "@/lib/axios";

const GuestDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [guest, setGuest] = useState<GuestResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [reservationHistory, setReservationHistory] = useState<any[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const data = await guestService.getById(id);  // id is already a string (ObjectID)
        setGuest(data);
      } catch {
        navigate(ROUTES.GUESTS);
      } finally {
        setIsLoading(false);
      }
    })();
  }, [id, navigate]);

  const loadReservationHistory = async () => {
    if (!id) return;
    try {
      setIsLoadingHistory(true);
      const response = await axiosInstance.get(`/guests/${id}/reservations`);
      setReservationHistory(response.data.items || []);
    } catch (error) {
      console.error('Failed to load reservation history:', error);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handleUpdate = async (values: Guest) => {
    if (!guest) return;
    setIsUpdating(true);
    try {
      const response: UpdateGuestResponse = await guestService.update(guest.id, values);
      setGuest(response.data);
      toast.success('Guest updated successfully');
    } catch {
      toast.error('Failed to update guest');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!guest) return;
    setIsDeleting(true);
    try {
      await guestService.delete(guest.id);
      toast.success('Guest deleted successfully');
      navigate(ROUTES.GUESTS);
    } catch {
      toast.error('Failed to delete guest');
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  // Convert GuestResponse to GuestFormValues
  const getFormValues = (guest: GuestResponse): Partial<GuestFormValues> => {
    return {
      first_name: guest.firstName,
      last_name: guest.lastName,
      gender: guest.gender,
      id_proof_type: guest.idProofType,
      id_proof_number: guest.idProofNumber,
      email: guest.email || "",
      phone: guest.phone || "",
      address: guest.address || "",
      guest_type: (guest.guestType || 'Regular') as 'Regular' | 'VIP',
    };
  };

  if (isLoading || !guest) {
    return <div className="text-center py-10">Loading...</div>;
  }

  const deleteButton = (
      <Button
        variant="destructive"
        className="gap-2"
        onClick={() => setShowDeleteDialog(true)}
        disabled={isDeleting}
      >
        <Trash className="h-4 w-4" />
        Delete Guest
      </Button>
    );

  const overview = (
    <>
      <CardTitle className="flex items-center gap-2">
        <User className="h-5 w-5" />
        {guest.firstName} {guest.lastName}
        {guest.guestType === 'VIP' && (
          <Badge variant="default" className="ml-2">
            <Crown className="h-3 w-3 mr-1" />
            VIP
          </Badge>
        )}
      </CardTitle>
      <CardDescription className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4" />
          {guest.email || 'No email'}
        </div>
        {guest.loyaltyPoints !== undefined && (
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Loyalty Points: {guest.loyaltyPoints}
          </div>
        )}
      </CardDescription>
    </>
  );

  return (
    <>
      <SingleItemLayout
        title="Guest Details"
        description="View and manage guest information."
        backHref={ROUTES.GUESTS}
        onBackClick={() => navigate(ROUTES.GUESTS)}
        actionButton={deleteButton}
        overview={overview}
      >
        <Tabs defaultValue="info" className="w-full">
          <TabsList>
            <TabsTrigger value="info">Guest Info</TabsTrigger>
            <TabsTrigger value="history" onClick={loadReservationHistory}>
              Reservation History
            </TabsTrigger>
          </TabsList>
          <TabsContent value="info">
            <GuestForm
              onSubmit={handleUpdate}
              defaultValues={getFormValues(guest)}
              isLoading={isUpdating}
              mode="update"
            />
          </TabsContent>
          <TabsContent value="history">
            <Card>
              <CardHeader>
                <CardTitle>Reservation History</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoadingHistory ? (
                  <div className="text-center py-8">Loading...</div>
                ) : reservationHistory.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No reservation history
                  </div>
                ) : (
                  <div className="space-y-4">
                    {reservationHistory.map((reservation) => (
                      <Card key={reservation.id} className="cursor-pointer hover:border-primary" onClick={() => navigate(`${ROUTES.RESERVATIONS}/${reservation.id}`)}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Badge variant="outline">{reservation.bookingCode}</Badge>
                                <Badge variant={reservation.status === 'CheckedOut' ? 'default' : 'secondary'}>
                                  {reservation.status}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Calendar className="h-4 w-4" />
                                <span>
                                  {new Date(reservation.checkInDate).toLocaleDateString('en-US')} - {new Date(reservation.checkOutDate).toLocaleDateString('en-US')}
                                </span>
                              </div>
                              <div className="text-sm">
                                {reservation.rooms.length} rooms • {formatVNDShort(reservation.totalCost)}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </SingleItemLayout>

      <DeleteConfirmationDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Confirm Delete"
        description="Are you sure you want to delete this item?"
        isDeleting={isDeleting}
      />
    </>
  );
};

export default GuestDetails;
