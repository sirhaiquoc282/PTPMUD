import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { RoomResponse } from "@/types/api/room";
import { RoomsListing } from "@/components/rooms/RoomsListing";
import { roomService } from "@/services/roomService";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { Pagination } from "@/components/pagination/Pagination";
import { PAGE_SIZE_OPTIONS } from "@/constants/pagination";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

const Rooms = () => {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState<RoomResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [hasPreviousPage, setHasPreviousPage] = useState(false);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        setIsLoading(true);
        const response = await roomService.getAll(currentPage, pageSize);
        let filteredRooms = response.items;
        
        // Filter by status
        if (statusFilter !== "all") {
          const statusMap: Record<string, number> = {
            available: 0,
            occupied: 1,
            maintenance: 2,
            cleaning: 3,
          };
          filteredRooms = response.items.filter(
            (room) => room.status === statusMap[statusFilter]
          );
        }
        
        setRooms(filteredRooms);
        setTotalPages(response.totalPages);
        setTotalCount(response.totalCount);
        setHasPreviousPage(response.hasPreviousPage);
        setHasNextPage(response.hasNextPage);
      } catch (error) {
        console.error('Failed to fetch rooms:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRooms();
  }, [currentPage, pageSize, statusFilter]);

  const handleRoomClick = (room: RoomResponse) => {
    navigate(`${ROUTES.ROOMS}/${room.id}`);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  const handleMarkCleaned = async (roomId: string) => {
    try {
      const updatedRoom = await roomService.markRoomCleaned(roomId);
      toast.success("Room marked as cleaned and is now available");
      
      // Update the room in the current list
      setRooms((prevRooms) => {
        const updatedRooms = prevRooms.map((room) =>
          room.id === roomId ? { ...room, status: updatedRoom.status } : room
        );
        
        // If filtering by "cleaning", remove the room from the list since it's now "available"
        if (statusFilter === "cleaning") {
          return updatedRooms.filter((room) => room.id !== roomId);
        }
        
        return updatedRooms;
      });
      
      // Refresh total count if needed
      const response = await roomService.getAll(currentPage, pageSize);
      setTotalCount(response.totalCount);
    } catch (error: any) {
      toast.error(error.message || "Failed to mark room as cleaned");
    }
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Rooms Management</h1>
          <p className="text-muted-foreground">Manage your hotel rooms and their status.</p>
        </div>
        <Button 
          onClick={() => navigate(ROUTES.ADD_ROOM)} 
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Room
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[200px]">
            <SelectValue>
              {statusFilter === "all" 
                ? "All"
                : statusFilter === "available"
                ? "Available"
                : statusFilter === "occupied"
                ? "Occupied"
                : statusFilter === "cleaning"
                ? "Cleaning"
                : statusFilter === "maintenance"
                ? "Maintenance"
                : "Filter by status"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="available">Available</SelectItem>
            <SelectItem value="occupied">Occupied</SelectItem>
            <SelectItem value="cleaning">Cleaning</SelectItem>
            <SelectItem value="maintenance">Maintenance</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <RoomsListing 
        rooms={rooms} 
        onRoomClick={handleRoomClick}
        onMarkCleaned={handleMarkCleaned}
        isLoading={isLoading}
      />

      {!isLoading && (
        <Pagination
          currentPage={currentPage}
          pageSize={pageSize}
          totalPages={totalPages}
          totalCount={totalCount}
          hasPreviousPage={hasPreviousPage}
          hasNextPage={hasNextPage}
          pageSizeOptions={PAGE_SIZE_OPTIONS}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          itemName="rooms"
        />
      )}
    </div>
  );
};

export default Rooms;
