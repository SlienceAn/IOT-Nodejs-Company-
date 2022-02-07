const sql = require('mssql');

let pool;

var config = {
    user: 'sa',
    password: '2wsx#EDC',
    server: '192.168.3.227',
    port: 1433
} 
 
const poolPromise = new sql.ConnectionPool(config)
  .connect()
  .then(pool => {
    console.log('Connected to MSSQL')
    return pool
  })
  .catch(err => console.log('Database Connection Failed! Bad Config: ', err))

async function ConnectSQL() {
    try {
        if (pool == null) {
            pool = await poolPromise
            console.log('SQL Connect');
        }
    } catch (err) {
        console.log(err)
    }
}

async function Select(command, STID) {
    return new Promise(async(resolve) => {
        try {
            if (pool == null) {
                await ConnectSQL()
            }
            const request = await pool.request()
            request.input('STID', sql.VarChar, STID)
            request.query(command, (err, result) => {
                if (result != undefined) {
                    if (result.recordset.length > 0) {
                        resolve(result.recordset)
                    } else {
                        resolve('null')
                    }
                } else {
                    resolve('null')
                }
            })
        } catch (err) {
            console.log(err)
            resolve('null')
        }
    })
}

async function Login(Command, ReqData){
    return new Promise(async(resolve) => {
        try {
            if (pool == null) {
                await ConnectSQL()
            }
            const request = await pool.request()
            request.input('UID', sql.VarChar, ReqData['UID'])
            request.input('UPW', sql.VarChar, ReqData['UPW'])
            request.input('PJID', sql.VarChar, ReqData['PJID'])
            request.query(Command, (err, result) => {
                if (result.recordset) {
                    if (result.recordset.length > 0) {
                        resolve(result.recordset)
                    } else {
                        resolve('null')
                    }
                } else {
                    resolve('null')
                }
            })
        } catch (err) {
            console.log(err)
            resolve('null')
        }
    })
}

async function LoginLog(Command, ReqData){
    return new Promise(async(resolve) => {
        try {
            if (pool == null) {
                await ConnectSQL()
            }
            const request = await pool.request()
            request.input('UID', sql.VarChar, ReqData['UID'])
            request.input('UPW', sql.VarChar, ReqData['UPW'])
            request.input('Success', sql.VarChar, ReqData['LogingSuccess'])
            request.input('IP', sql.VarChar, ReqData['IP'])
            request.input('Agent', sql.VarChar, ReqData['Agent'])
            request.query(Command, (err, result) => {
                if (err){
                    resolve(false)
                }else{
                    resolve(true)
                }
            })
        } catch (err) {
            console.log(err)
            resolve('null')
        }
    })
}

async function Event(Command, ReqData){
    return new Promise(async(resolve) => {
        try {
            if (pool == null) {
                await ConnectSQL()
            }
            const request = await pool.request()
            request.input('UID', sql.VarChar, ReqData['UID'])
            request.input('UPW', sql.VarChar, ReqData['UPW'])
            request.input('PJID', sql.VarChar, ReqData['PJID'])
            request.query(Command, (err, result) => {
                if (result.recordset) {
                    if (result.recordset.length > 0) {
                        resolve(result.recordset)
                    } else {
                        resolve('null')
                    }
                } else {
                    resolve('null')
                }
            })
        } catch (err) {
            console.log(err)
            resolve('null')
        }
    })
}

async function Info(Command, ReqData) {
    return new Promise(async(resolve) => {
        try {
            if (pool == null) {
                await ConnectSQL()
            }
            const request = await pool.request()
            request.input('STID', sql.VarChar, ReqData['STID'])
            request.input('Switch', sql.VarChar, ReqData['Switch'])
            request.query(Command, (err, result) => {
                if (result) 
                    if (result.recordset.length > 0)
                        resolve(result.recordset)
                else resolve('null')
            })
        } catch (err) {
            console.log(err)
            resolve('null')
        }
    })
}

async function SettingLog(Command, ReqData){
    try {
        if (pool == null) {
            await ConnectSQL()
        }
        const request = await pool.request()
        request.input('UID', sql.VarChar, ReqData['UID'])
        request.input('PJID', sql.VarChar, ReqData['PJID'])
        request.input('STID', sql.VarChar, ReqData['STID'])
        request.input('Content', sql.VarChar, ReqData['Content'])
        request.query(Command)
    } catch (err) {
        console.log(err)
        resolve('null')
    }
}

async function UpdateSwitch(Command, ReqData) {
    return new Promise(async(resolve) => {
        try {
            if (pool == null) {
                await ConnectSQL()
            }
            const request = await pool.request()
            request.input('Switch', sql.VarChar, Switch)
            request.query(command, (err, result) => {
                if (result) {
                    resolve('true')
                } else {
                    resolve('null')
                }
            })
        } catch (err) {
            console.log(err)
            resolve('null')
        }
    })
}

async function EventHistory(Command, ReqData){
    return new Promise(async(resolve) => {
        try {
            if (pool == null) {
                await ConnectSQL()
            }
            const request = await pool.request()
            request.input('PJID', sql.VarChar, ReqData['PJID'])
            request.input('STID', sql.VarChar, ReqData['STID'])
            request.input('dateStart', sql.VarChar, ReqData['dateStart'])
            request.input('dateEnd', sql.VarChar, ReqData['dateEnd'])
            request.query(Command, (err, result) => {
                if (result) {
                    resolve(result.recordset)
                } else {
                    resolve('null')
                }
            })
        } catch (err) {
            console.log(err)
            resolve('null')
        }
    })
}

async function Updateref(command, STID, ref) {
    return new Promise(async(resolve) => {
        try {
            if (pool == null) {
                await ConnectSQL()
            }
            const request = await pool.request()
            request.input('ref', sql.VarChar, ref)
            request.query(command, (err, result) => {
                if (result != undefined) {
                    resolve('true')
                } else {
                    resolve('null')
                }
            })
        } catch (err) {
            console.log(err)
            resolve('null')
        }
    })
}



module.exports = {
    ConnectSQL,
    Select,
    Login,
    LoginLog,
    Event,
    EventHistory,
    Info,
    SettingLog,
    UpdateSwitch,
    Updateref,
    poolPromise
}