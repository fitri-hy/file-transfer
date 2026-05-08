import { WebSocketServer } from "ws";

const wss =
  new WebSocketServer({
    port:3000
  });

const clients =
  new Map();

const transfers =
  new Map();

const alive =
  socket =>
    socket &&
    socket.readyState === 1;

const send =
  (
    socket,
    data
  ) => {

    if (!alive(socket)) {
      return;
    }

    socket.send(
      JSON.stringify(data)
    );
  };

const removeTransfer =
  id => {

    const peer =
      transfers.get(id);

    if (peer) {

      transfers.delete(peer);
    }

    transfers.delete(id);
  };

const broadcastClients =
  () => {

    const receivers =
      [];

    for (const [
      id,
      socket
    ] of clients) {

      if (
        socket.info?.role ===
        "receiver"
      ) {

        receivers.push({
          id,
          name:
            socket.info.name
        });
      }
    }

    for (const [
      ,
      socket
    ] of clients) {

      send(
        socket,
        {
          type:"clients",
          clients:receivers
        }
      );
    }
  };

wss.on(
  "connection",
  socket => {

    let clientId =
      null;

    socket.binaryType =
      "arraybuffer";

    socket.on(
      "message",
      (
        raw,
        isBinary
      ) => {

        if (isBinary) {

          if (!clientId) {
            return;
          }

          const targetId =
            transfers.get(
              clientId
            );

          if (!targetId) {
            return;
          }

          const target =
            clients.get(
              targetId
            );

          if (!alive(target)) {

            removeTransfer(
              clientId
            );

            return;
          }

          target.send(
            raw,
            {
              binary:true
            }
          );

          return;
        }

        let message;

        try {

          message =
            JSON.parse(
              raw.toString()
            );

        } catch {

          return;
        }

        if (
          message.type ===
          "register"
        ) {

          clientId =
            message.clientId;

          socket.info = {
            id:
              message.clientId,
            role:
              message.role,
            name:
              message.name
          };

          clients.set(
            clientId,
            socket
          );

          broadcastClients();

          return;
        }

        if (
          message.type ===
          "connect"
        ) {

          const receiver =
            clients.get(
              message.target
            );

          if (!alive(receiver)) {

            send(
              socket,
              {
                type:"receiver-offline"
              }
            );

            return;
          }

          transfers.set(
            clientId,
            message.target
          );

          transfers.set(
            message.target,
            clientId
          );

          send(
            receiver,
            {
              type:"incoming",
              file:
                message.file,
              size:
                message.size,
              from:
                socket.info.name
            }
          );

          return;
        }

        if (
          message.type ===
          "accept"
        ) {

          const senderId =
            transfers.get(
              clientId
            );

          if (!senderId) {
            return;
          }

          const sender =
            clients.get(
              senderId
            );

          send(
            sender,
            {
              type:"accepted"
            }
          );

          return;
        }

        if (
          message.type ===
          "reject"
        ) {

          const senderId =
            transfers.get(
              clientId
            );

          if (!senderId) {
            return;
          }

          const sender =
            clients.get(
              senderId
            );

          send(
            sender,
            {
              type:"rejected"
            }
          );

          removeTransfer(
            clientId
          );

          return;
        }

        if (
          message.type ===
          "end"
        ) {

          const targetId =
            transfers.get(
              clientId
            );

          if (!targetId) {
            return;
          }

          const target =
            clients.get(
              targetId
            );

          send(
            target,
            {
              type:"end"
            }
          );

          removeTransfer(
            clientId
          );

          return;
        }
      }
    );

    socket.on(
      "close",
      () => {

        if (!clientId) {
          return;
        }

        const peerId =
          transfers.get(
            clientId
          );

        if (peerId) {

          const peer =
            clients.get(
              peerId
            );

          send(
            peer,
            {
              type:"peer-disconnected"
            }
          );
        }

        removeTransfer(
          clientId
        );

        clients.delete(
          clientId
        );

        broadcastClients();
      }
    );
  }
);

console.log(
  "ws://localhost:3000"
);