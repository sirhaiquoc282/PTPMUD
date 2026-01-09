import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import FormLayout from "@/layouts/FormLayout";
import { ServiceForm } from "@/components/services/ServiceForm";
import { serviceService } from "@/services/serviceService";
import type { Service } from "@/types/api/service";
const AddService = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (data: Service) => {
    try {
      setIsLoading(true);
      await serviceService.create(data);
      toast.success('Service created successfully');
      navigate(-1);
    } catch (error) {
      toast.error('Failed to create service');
      console.error("Error creating service:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <FormLayout
      title="Add New Service"
      description="Add new service to the system."
    >
      <ServiceForm onSubmit={handleSubmit} isLoading={isLoading} mode="create" />
    </FormLayout>
  );
};

export default AddService;

