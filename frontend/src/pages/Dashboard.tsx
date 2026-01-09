import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon, TrendingUp, BedDouble, AlertCircle } from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDongSign } from "@fortawesome/free-solid-svg-icons";

// Helper to support byPrefixAndName.fas['dong-sign'] syntax
const byPrefixAndName = {
  fas: {
    'dong-sign': faDongSign,
  }
};

import { reportService } from "@/services/reportService";
import { formatVNDShort } from "@/utils/formatCurrency";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { reservationService } from "@/services/reservationService";

const Dashboard = () => {
  const [startDate, setStartDate] = useState<Date>(() => {
    const date = new Date();
    date.setDate(1); // First day of current month
    return date;
  });
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [revenueData, setRevenueData] = useState<any>(null);
  const [occupancyData, setOccupancyData] = useState<any>(null);
  const [topServices, setTopServices] = useState<any[]>([]);
  const [outstandingDebts, setOutstandingDebts] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const loadReports = async () => {
    try {
      setIsLoading(true);
      const [revenue, occupancy, services, debts] = await Promise.all([
        reportService.getRevenueReport(
          startDate.toISOString().split('T')[0],
          endDate.toISOString().split('T')[0]
        ),
        reportService.getOccupancyRate(
          startDate.toISOString().split('T')[0],
          endDate.toISOString().split('T')[0]
        ),
        reportService.getTopServices(
          startDate.toISOString().split('T')[0],
          endDate.toISOString().split('T')[0],
          10
        ),
        reportService.getOutstandingDebts()
      ]);

      setRevenueData(revenue);
      setOccupancyData(occupancy);
      setTopServices(services.items || []);
      setOutstandingDebts(debts);
    } catch (error) {
      console.error("Error loading reports:", error);
      toast.error("Failed to load reports");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, [startDate, endDate]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Reports & Statistics</h1>
          <p className="text-muted-foreground mt-2">
            Hotel operations overview
          </p>
        </div>
        <div className="flex gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className={cn("w-[240px] justify-start text-left font-normal")}>
                <CalendarIcon className="mr-2 h-4 w-4" />
                {startDate ? format(startDate, "dd/MM/yyyy") : "From date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={startDate}
                onSelect={(date) => date && setStartDate(date)}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className={cn("w-[240px] justify-start text-left font-normal")}>
                <CalendarIcon className="mr-2 h-4 w-4" />
                {endDate ? format(endDate, "dd/MM/yyyy") : "To date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={endDate}
                onSelect={(date) => date && setEndDate(date)}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          <Button onClick={loadReports} disabled={isLoading}>
            {isLoading ? "Loading..." : "Refresh"}
          </Button>
          <Button 
            variant="outline" 
            onClick={async () => {
              try {
                await reservationService.autoCancelExpired();
                toast.success("Expired bookings cancelled");
                loadReports();
              } catch (error) {
                toast.error("Failed to cancel expired bookings");
              }
            }}
          >
            Cancel Expired Bookings
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Revenue
            </CardTitle>
            <FontAwesomeIcon icon={byPrefixAndName.fas['dong-sign']} className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {revenueData ? formatVNDShort(revenueData.totalRevenue || 0) : "..."}
            </div>
            <p className="text-xs text-muted-foreground">
              {revenueData?.totalReservations || 0} reservations
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Occupancy Rate
            </CardTitle>
            <BedDouble className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {occupancyData ? `${occupancyData.occupancyRate?.toFixed(1) || 0}%` : "..."}
            </div>
            <p className="text-xs text-muted-foreground">
              {occupancyData?.occupiedRoomNights || 0} / {occupancyData?.totalRoomNights || 0} room nights
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Average Revenue
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {revenueData ? formatVNDShort(revenueData.averageRevenue || 0) : "..."}
            </div>
            <p className="text-xs text-muted-foreground">
              per reservation
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Outstanding Debts
            </CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {outstandingDebts ? formatVNDShort(outstandingDebts.totalOutstanding || 0) : "..."}
            </div>
            <p className="text-xs text-muted-foreground">
              {outstandingDebts?.debts?.length || 0} unpaid reservations
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top Services */}
        <Card>
          <CardHeader>
            <CardTitle>Top Services</CardTitle>
            <CardDescription>
              Top 10 most used services
            </CardDescription>
          </CardHeader>
          <CardContent>
            {topServices.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Service Name</TableHead>
                    <TableHead className="text-right">Quantity</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topServices.map((service, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{service.name}</TableCell>
                      <TableCell className="text-right">{service.count}</TableCell>
                      <TableCell className="text-right">{formatVNDShort(service.revenue)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No data available
              </p>
            )}
          </CardContent>
        </Card>

        {/* Outstanding Debts */}
        <Card>
          <CardHeader>
            <CardTitle>Outstanding Debts</CardTitle>
            <CardDescription>
              List of reservations with incomplete payments
            </CardDescription>
          </CardHeader>
          <CardContent>
            {outstandingDebts?.debts && outstandingDebts.debts.length > 0 ? (
              <div className="space-y-4 max-h-[400px] overflow-y-auto">
                {outstandingDebts.debts.map((debt: any) => (
                  <div key={debt.reservationId} className="border rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="outline">{debt.bookingCode}</Badge>
                      <Badge variant={debt.outstandingAmount > 0 ? "destructive" : "default"}>
                        {formatVNDShort(debt.outstandingAmount)}
                      </Badge>
                    </div>
                    <p className="text-sm font-medium">{debt.guestName}</p>
                    <p className="text-xs text-muted-foreground">
                      Check-out date: {new Date(debt.checkOutDate).toLocaleDateString('en-US')}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No outstanding debts
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;

