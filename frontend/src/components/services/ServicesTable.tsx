import { Building2, ChevronRight } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ServiceResponse } from "@/types/api/service";
import { formatVNDShort } from "@/utils/formatCurrency";

interface ServicesTableProps {
  services: ServiceResponse[];
  onServiceClick?: (service: ServiceResponse) => void;
}

export const ServicesTable = ({ services, onServiceClick }: ServicesTableProps) => {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Service Name</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Price</TableHead>
            <TableHead>Branch</TableHead>
            <TableHead className="w-[100px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {services.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                No services found
              </TableCell>
            </TableRow>
          ) : (
            services.map((service) => (
              <TableRow 
                key={service.id} 
                className="cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => onServiceClick?.(service)}
              >
                <TableCell className="font-medium">{service.name}</TableCell>
                <TableCell className="text-muted-foreground max-w-md truncate">
                  {service.description}
                </TableCell>
                <TableCell>
                  <span>{formatVNDShort(service.price)}</span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Building2 className="h-4 w-4" />
                    <span>Branch #{service.branchId}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <ChevronRight className="h-4 w-4 text-muted-foreground inline-block" />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
};

