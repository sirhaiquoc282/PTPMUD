import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ServiceForm } from "@/components/services/ServiceForm";
import type { Service, ServiceResponse } from "@/types/api/service";
import { serviceService } from "@/services/serviceService";
import { ROUTES } from "@/constants/routes";
import { Button } from "@/components/ui/button";
import { Building2, Trash } from "lucide-react";
import { CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { DeleteConfirmationDialog } from "@/components/Dialog/DeleteConfirmationDialog";
import SingleItemLayout from "@/layouts/SingleItemLayout";
import LoadingSpinner from "@/components/Loader/LoadingSpinner";
import { formatVNDShort } from "@/utils/formatCurrency";

const ServiceDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [service, setService] = useState<ServiceResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  useEffect(() => {
    const fetchService = async () => {
      if (!id) return;
      
      try {
        setIsLoading(true);
        const data = await serviceService.getById(id);  // id is already a string (ObjectID)
        setService(data);
      } catch (error) {
        console.error('Failed to fetch service:', error);
        navigate(ROUTES.SERVICES);
      } finally {
        setIsLoading(false);
      }
    };

    fetchService();
  }, [id, navigate]);

  const handleUpdate = async (data: Partial<Service>) => {
    if (!id || !service) return;

    try {
      setIsUpdating(true);
      const response = await serviceService.update(id, data);  // id is already a string (ObjectID)
      setService(response.data);
      toast.success('Service updated successfully');
    } catch (error) {
      console.error('Failed to update service:', error);
      toast.error('Failed to update service');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await serviceService.delete(id!);  // id is already a string (ObjectID)
      toast.success('Service deleted successfully');
      navigate(ROUTES.SERVICES);
    } catch (error) {
      console.error('Failed to delete service:', error);
      toast.error('Failed to delete service');
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  if (isLoading || !service) {
    return <LoadingSpinner />;
  }

  const deleteButton = (
    <Button
      variant="destructive"
      className="gap-2"
      onClick={() => setShowDeleteDialog(true)}
      disabled={isDeleting}
    >
      <Trash className="h-4 w-4" />
      Delete Service
    </Button>
  );

  const serviceOverview = (
    <>
      <CardTitle className="flex items-center gap-2">
        {service.name}
      </CardTitle>
      <CardDescription className="flex items-center gap-2">
        {formatVNDShort(service.price)}
        <span className="mx-2">•</span>
        <Building2 className="h-4 w-4" />
        Branch #{service.branchId}
      </CardDescription>
    </>
  );

  return (
    <>
      <SingleItemLayout
        title="Service Details"
        description="View and manage service information"
        backHref={ROUTES.SERVICES}
        onBackClick={() => navigate(ROUTES.SERVICES)}
        actionButton={deleteButton}
        overview={serviceOverview}
      >
        <ServiceForm
          onSubmit={handleUpdate}
          defaultValues={{
            name: service.name,
            description: service.description,
            price: service.price,
            branchId: service.branchId  // Already a string (ObjectID)
          }}
          isLoading={isUpdating}
          mode="update"
        />
      </SingleItemLayout>

      <DeleteConfirmationDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete Service"
        description="Are you sure you want to delete this service? This action cannot be undone."
        isDeleting={isDeleting}
      />
    </>
  );
};

export default ServiceDetails;

