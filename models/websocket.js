var WebSocket = require('ws');
var sql = require('../models/sql')

var wss;

var WebSocketClientArray = []

var DisconnectCount = 0

OpenWebSocket(50000)

setInterval(CheckOfflineStationCount, 60000);

function CheckOfflineStationCount() {
    var SQLCommand = 'SELECT COUNT(Area) as c FROM JunoCtrl.dbo.Alarm_Kh500 WHERE A_Type = 0 AND Restord = 0'
    sql.Select(SQLCommand).then(result => {
        if (result != 'null') {
            result.forEach(item => {
                if (DisconnectCount != item['c']) {
                    console.log('Update')
                    DisconnectCount = item['c']
                    BoardCast('Update')
                }
            })
        }
    })
}

function BoardCast(message) {
    wss.clients.forEach(function each(client) {
        if (client.readyState === WebSocket.OPEN) {
            client.send(message);
        }
    })
}

function OpenWebSocket(port) {
    var Option = {
        Port: port
    }
    wss = new WebSocket.Server({ port: Option.Port });
    wss.once('error', function(err) {
        OpenWebSocket(port += 1)
    })
    wss.once('listening', function(even) {
        console.log('Web Socket open on ' + Option.Port)
    })
    wss.on('connection', function connection(ws) {
        console.log('New Connect from ' + ws._socket.remoteAddress + ':' + ws._socket.remotePort)
    });
}

module.exports = {

}