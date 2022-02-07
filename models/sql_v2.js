const { reject } = require('lodash');
const sql = require('mssql');
const sql_conn = require('./sql')

let pool;

var config = {
    user: 'sa',
    password: '2wsx#EDC',
    server: '192.168.3.227',
    port: 1433
}

async function ConnectSQL() {
    try {
        if (pool == null) {
            pool = await sql_conn.poolPromise
            console.log('SQL Connect')
        }
    } catch (err) {
        console.log(err)
    }
}

async function Select(command, STID) {
    return new Promise(async (resolve) => {
        try {
            if (pool == null) {
                await ConnectSQL()
            }
            const request = await pool.request()
            request.input('STID', sql.VarChar, STID)
            request.query(command, (err, result) => {
                console.log(err)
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

async function Login(Command, ReqData) {
    return new Promise(async (resolve) => {
        try {
            if (pool == null) {
                await ConnectSQL()
            }
            const request = await pool.request()
            request.input('UID', sql.VarChar, ReqData['UID'])
            request.input('UPW', sql.VarChar, ReqData['UPW'])
            request.input('PJID', sql.VarChar, ReqData['PJID'])
            request.input('SessionID', sql.VarChar, ReqData['SessionID'])
            request.query(Command, (err, result) => {
                if (result) {
                    if (result.recordset) {
                        if (result.recordset.length > 0) {
                            resolve(result.recordset)
                        } else {
                            resolve('null')
                        }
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

async function Logout(Command, ReqData) {
    return new Promise(async (resolve) => {
        try {
            if (pool == null) {
                await ConnectSQL()
            }
            const request = await pool.request()
            request.input('SessionID', sql.VarChar, ReqData['SessionID'])
            request.query(Command, (err, result) => {
                if (result) {
                    if (result.rowsAffected) {
                        if (result.rowsAffected[0] > 0) {
                            resolve(true)
                        } else {
                            resolve(false)
                        }
                    } else {
                        resolve(false)
                    }
                } else {
                    resolve(false)
                }
            })
        } catch (err) {
            console.log(err)
            resolve(false)
        }
    })
}

async function LoginLog(Command, ReqData) {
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
        request.input('SessionID', sql.VarChar, ReqData['SessionID'])
        request.query(Command)
    } catch (err) {
        console.log(err)
    }
}

async function LoginCheck(Command, ReqData) {
    return new Promise(async (resolve) => {
        try {
            if (pool == null) {
                await ConnectSQL()
            }
            const request = await pool.request()
            request.input('SessionID', sql.VarChar, ReqData['SessionID'])
            request.query(Command, (err, result) => {
                if (result.recordset) {
                    if (result.recordset.length > 0) {
                        resolve(result.recordset)
                    } else {
                        resolve(false)
                    }
                } else {
                    resolve(false)
                }
            })
        } catch (err) {
            console.log(err)
            resolve('null')
        }
    })
}

async function LoginAccount(Command, ReqData) {
    return new Promise(async (resolve) => {
        try {
            if (pool == null) {
                await ConnectSQL()
            }
            const request = await pool.request()
            request.input('UID', sql.VarChar, ReqData['UID'])
            request.query(Command, (err, result) => {
                if (result) {
                    if (result.recordset) {
                        if (result.recordset.length > 0) {
                            resolve(result.recordset)
                        } else {
                            resolve('null')
                        }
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

async function Event(Command, ReqData) {
    return new Promise(async (resolve) => {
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

async function Healthy(Command, ReqData) {
    return new Promise(async (resolve) => {
        try {
            if (pool == null) {
                await ConnectSQL()
            }
            const request = await pool.request()
            request.input('PJID', sql.VarChar, ReqData['PJID'])
            request.input('STID', sql.VarChar, ReqData['STID'])
            request.input('DateYearPart', sql.VarChar, ReqData['Year'])
            request.input('DateMonthPart', sql.VarChar, ReqData['Month'])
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
    return new Promise(async (resolve) => {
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

async function SettingLog(Command, ReqData) {
    return new Promise(async (resolve) => {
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
    })
}

async function ChangingInfo(Command, ReqData) {
    return new Promise(async (resolve) => {
        try {
            if (pool == null) {
                await ConnectSQL()
            }
            const request = await pool.request()
            request.input('STID', sql.VarChar, ReqData['STID'])
            request.input('ChangeSTID', sql.VarChar, ReqData['ChangeSTID'])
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

async function ChangingLog(Command, ReqData) {
    return new Promise(async (resolve) => {
        try {
            if (pool == null) {
                await ConnectSQL()
            }
            const request = await pool.request()
            request.input('UID', sql.VarChar, ReqData['UID'])
            request.input('BeforePJID', sql.VarChar, ReqData['PJID'])
            request.input('BeforeSTID', sql.VarChar, ReqData['STID'])
            request.input('BeforeModelType', sql.VarChar, ReqData['ModelType'])
            request.input('BeforePort', sql.VarChar, ReqData['Port'])
            request.input('AfterPJID', sql.VarChar, ReqData['ChangePJID'])
            request.input('AfterSTID', sql.VarChar, ReqData['ChangeSTID'])
            request.input('AfterModelType', sql.VarChar, ReqData['ChangeModelType'])
            request.input('AfterPort', sql.VarChar, ReqData['ChangePort'])
            request.input('Content', sql.VarChar, ReqData['Content'])
            request.query(Command)
        } catch (err) {
            console.log(err)
            resolve('null')
        }
    })
}

async function UpdateSwitch(Command, ReqData) {
    return new Promise(async (resolve) => {
        try {
            if (pool == null) {
                await ConnectSQL()
            }
            const request = await pool.request()
            for (var Index in ReqData['STID']) {
                request.input('tag' + Index, sql.VarChar, ReqData['STID'][Index])
            }
            request.input('Switch', sql.TinyInt, ReqData['Switch'])
            request.query(Command, (err, result) => {
                if (result) {
                    resolve('true')
                } else {
                    console.log(err)
                    resolve('null')
                }
            })
        } catch (err) {
            console.log(err)
            resolve('null')
        }
    })
}

async function EventInspection(Command, ReqData) {
    return new Promise(async (resolve) => {
        try {
            if (pool == null) {
                await ConnectSQL()
            }
            const request = await pool.request()
            request.input('ID', sql.VarChar, ReqData['SessionID'])
            request.input('STID', sql.VarChar, ReqData['STID'])
            request.query(Command, (err, result) => {
                console.log(result)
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
//插入報表資料
async function InsertInspection(Command, ReqData) {
    return new Promise(async resolve => {
        try {
            if (pool == null) {
                await ConnectSQL()
            }
            const request = await pool.request()
            request.input('BookID', sql.Char, ReqData['BookID'])
            request.input('Environmental', sql.NVarChar, ReqData['Environmental'])
            request.input('Outside', sql.NVarChar, ReqData['Outside'])
            request.input('Electricity', sql.NVarChar, ReqData['Electricity'])
            request.input('FixedCheck', sql.NVarChar, ReqData['FixedCheck'])
            request.input('LockCheck', sql.NVarChar, ReqData['LockCheck'])
            request.input('Clean', sql.NVarChar, ReqData['Clean'])
            request.input('Surrounding1M', sql.NVarChar, ReqData['Surrounding1M'])
            request.input('Surrounding50M', sql.NVarChar, ReqData['Surrounding50M'])
            request.input('ValueStable', sql.NVarChar, ReqData['ValueStable'])
            request.input('FixRecord', sql.NVarChar, ReqData['FixRecord'])
            request.input('Migrate', sql.NVarChar, ReqData['Migrate'])
            request.query(Command, (err, result) => {
                console.log(err)
                if (result) {
                    if (result.rowsAffected) {
                        if (result.rowsAffected[0] > 0) {
                            resolve(true)
                        } else {
                            resolve(false)
                        }
                    } else {
                        resolve(false)
                    }
                } else {
                    resolve(false)
                }
            })
        } catch (err) {
            console.log(err)
            resolve(false);
        }
    });
}
//撈取報表資料
async function SelectInspection(Command, ReqData) {
    return new Promise(async resolve => {
        try {
            if (pool == null) {
                await ConnectSQL()
            }
            const request = await pool.request()
            request.input('start', sql.VarChar, ReqData['start'])
            request.input('end', sql.VarChar, ReqData['end'])
            request.input('place',sql.VarChar,ReqData['place'])
            request.query(Command, (err, result) => {
                console.log(err)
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
async function UpdateInspection(Command, ReqData) {
    return new Promise(async (resolve) => {
        try {
            if (pool == null) {
                await ConnectSQL()
            }
            const request = await pool.request()
            request.input('InspectionID', sql.VarChar, ReqData['InspectionID'])
            request.input('Weather', sql.TinyInt, ReqData['Weather'])
            request.input('BookID', sql.VarChar, ReqData['BookID'])
            request.query(Command, (err, result) => {
                if (result) {
                    if (result.rowsAffected) {
                        if (result.rowsAffected[0] > 0) {
                            resolve(true)
                        } else {
                            resolve(false)
                        }
                    } else {
                        resolve(false)
                    }
                } else {
                    resolve(false)
                }
            })
        } catch (err) {
            console.log(err)
            resolve(false)
        }
    })
}
//插入圖片路徑
async function InsertPhoto(Command, ReqData) {
    return new Promise(async (resolve) => {
        try {
            if (pool == null) {
                await ConnectSQL()
            }
            const request = await pool.request()
            request.input('BookID', sql.VarChar, ReqData['BookID'])
            request.input('East', sql.NVarChar,ReqData['PhotoPath'][0])
            request.input('South', sql.NVarChar,ReqData['PhotoPath'][1])
            request.input('North', sql.NVarChar, ReqData['PhotoPath'][2])
            request.input('West', sql.NVarChar, ReqData['PhotoPath'][3])
            request.query(Command, (err, result) => {
                console.log(err)
                if (result) {
                    if (result.rowsAffected) {
                        if (result.rowsAffected[0] > 0) {
                            resolve(true)
                        } else {
                            resolve(false)
                        }
                    } else {
                        resolve(false)
                    }
                } else {
                    resolve(false)
                }
            })
        } catch (err) {
            console.log(err)
            resolve(false)
        }
    })
}
async function EventHistory(Command, ReqData) {
    return new Promise(async (resolve) => {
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
// 暫時無用
async function Updateref(command, STID, ref) {
    return new Promise(async (resolve) => {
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

async function MaintainPhotoLog(Command, ReqData) {
    return new Promise(async (resolve) => {
        try {
            if (pool == null) {
                await ConnectSQL()
            }
            const request = await pool.request()
            request.input('ID', sql.VarChar, ReqData['UID'])
            request.input('STID', sql.VarChar, ReqData['STID'])
            request.input('PhotoList', sql.NVarChar, ReqData['PhotoList'])
            request.query(Command, (err, result) => {
                if (err) {
                    resolve(false)
                } else {
                    resolve(true)
                }
            })
        } catch (err) {
            console.log(err)
            resolve('null')
        }
    })
}

async function CompareRecord(Command, ReqData) {
    return new Promise(async (resolve) => {
        try {
            if (pool == null) {
                await ConnectSQL()
            }
            const request = await pool.request()
            request.input('stid', sql.VarChar, ReqData['STID'])
            request.input('comid', sql.VarChar, ReqData['COMID'])
            request.input('dateStart', sql.VarChar, ReqData['dateStart'])
            request.input('dateEnd', sql.VarChar, ReqData['dateEnd'])
            console.log(Command);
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
module.exports = {
    ConnectSQL,
    Select,
    Login,
    Logout,
    LoginCheck,
    LoginLog,
    LoginAccount,
    Event,
    EventHistory,
    EventInspection,
    Healthy,
    Info,
    SettingLog,
    ChangingInfo,
    ChangingLog,
    UpdateSwitch,
    Updateref,
    MaintainPhotoLog,
    UpdateInspection,
    InsertInspection,
    CompareRecord,
    SelectInspection,
    InsertPhoto
}