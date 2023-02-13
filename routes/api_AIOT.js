const express = require("express");
const router = express.Router();
const sql = require("mssql");
const config = {
    user: 'tingan',
    password: 'wu/60',
    server: '192.168.3.54',
    port: 1433
}
router.route("/")
    .get(function (req, res, next) {
        let allSQL = ""//test
        let partSQL = ""//test
        if (!req.body) {
            res.status(404).send("未接收參數")
        } else {
            new sql.ConnectionPool(config).connect().then(pool => {
                return pool
                    .request()
                    .query(`SELECT 
                            [STID],
                            [STName_TW],[actSWOnLine]
                            FROM [AIOT].[dbo].[ctrlStation] 
                            where stid = '${req.query.stid}'`)
            }).then(result => {
                const rows = result.recordset
                res.status(200).json(rows);
                sql.close();
            }).catch(err => {
                res.status(500).send("查詢失敗," + err)
                sql.close();
            });
        }
    })
    .post(function (req, res, next) {
        let setSQL = ""
        const data = {
            refSWAIOT: req.body.refStid,
            refSWCh5: req.body.swch5,
            refSWCh6: req.body.swch6,
            refSWCh7: req.body.swch7,
            refSWCh8: req.body.swch8,
        }
        Object.keys(data).map(el => {
            if (data[el] !== null) {
                setSQL += `${el} = '${data[el]}',`
            }
        })
        new sql.ConnectionPool(config).connect().then(pool => {
            return pool
                .request()
                .query(`Update [AIOT].[dbo].[ctrlStation] 
                        set 
                        actSWOnLine = ${parseInt(req.body.status)},
                        ${setSQL.substring(0, setSQL.length - 1)}
                        where STID='${req.body.stid}'`)
        }).then(result => {
            res.status(200).send("success!!");
        }).catch(err => {
            res.status(500).send("更新失敗," + err)
        })
    })
module.exports = router;