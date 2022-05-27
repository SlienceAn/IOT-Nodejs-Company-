const net = require('net')

async function Write(ProjectID, FileName, Content) {
    var client = new net.Socket();

    client.connect(18800, '192.168.3.218', function () {
        client.write('CREATE,' + ProjectID + ',' + FileName + ',' + Content + ';');
    });
    // client.connect(9000, '192.168.3.135', function() {
    //     client.write('CREATE,'+ ProjectID + ','+ FileName + ',' + Content + ';');
    // });
}

module.exports = {
    Write
}