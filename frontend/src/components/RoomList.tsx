import type { Room } from '../../../shared/game/types.js';

interface Props {
  rooms: Room[];
  onJoinRoom?: (roomId: string) => void;
}

function RoomList({ rooms, onJoinRoom }: Props) {
  return (
    <section className="panel-ornate">
      <h2>Salas públicas abertas</h2>
      <ul>
        {rooms.map((room) => (
          <li key={room.id}>
            {room.id} - {room.players.length} jogadores
            {onJoinRoom && (
              <button type="button" onClick={() => onJoinRoom(room.id)} style={{ marginLeft: '0.5rem' }}>
                Entrar
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default RoomList;
