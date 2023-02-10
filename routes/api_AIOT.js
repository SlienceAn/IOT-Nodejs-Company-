const express = require("express");
const router = express.Router();
const path = require("path");
const sql = require("mssql");
const config = {
    user: 'tingan',
    password: 'wu/60',
    server: '192.168.3.54',
    port: 1433
}
router.route("/")
    .get(function (req, res, next) {
        if (!req.body) {
            res.status(404).send("未接收參數")
        } else {
            new sql.ConnectionPool(config).connect().then(pool => {
                return pool
                    .request()
                    .query(`SELECT [ProjID],[STID],[STName_TW],[IIT],[actSWOnLine]
                        FROM [AIOT].[dbo].[ctrlStation] where stid = '${req.query.stid}'`)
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
        new sql.ConnectionPool(config).connect().then(pool => {
            return pool
                .request()
                .query(`Update [AIOT].[dbo].[ctrlStation] 
                        set actSWOnLine = ${parseInt(req.body.status)},refSWAIOT = ${req.body.refStid} 
                        where STID='${req.body.stid}'`)
        }).then(result => {
            res.status(200).send("success!!");
        }).catch(err => {
            res.status(500).send("更新失敗," + err)
        })
    })
module.exports = router;