from models.transporter import Transporter

class TransporterService:
    
    def __init__(self):
        self.transporter_list: list[Transporter] = []
    
    async def get_transporter_by_id(self, id: int) -> Transporter | None:
        for transporter in self.transporter_list:
            if transporter.id == id:
                return transporter
        return None
    
    async def get_all_transporters(self) -> list[Transporter]:
        return self.transporter_list
    
    async def create_transporter(self, transporter: Transporter) -> Transporter | None:
        self.transporter_list.append(transporter)
        return transporter  
    
    async def update_transporter(self, transporter_id: int, transporter: Transporter) -> Transporter | None:
        for transporter in self.transporter_list:
            if transporter.id == transporter_id:
                transporter.current_location = transporter.current_location
                transporter.capacity = transporter.capacity
                transporter.current_weight = transporter.current_weight
                return transporter
        return None
    
    async def delete_transporter(self, transporter_id: int) -> Transporter | None:
        self.transporter_list.remove(transporter_id)