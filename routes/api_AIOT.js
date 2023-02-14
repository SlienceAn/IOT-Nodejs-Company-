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
    .get(async function (req, res) {
        const pool = new sql.ConnectionPool(config);
        const poolConnect = pool.connect();
        await poolConnect;
        const queryGroup = req.query.stid.split(",");
        let rows = await Promise.all(queryGroup.map(async (el) => {
            try {
                const result = await pool.request()
                    .input('stid', sql.VarChar, el)
                    .query(`SELECT 
                        [STID],
                        [STName_TW],[actSWOnLine]
                        FROM [AIOT].[dbo].[ctrlStation] 
                        where stid = @stid`)
                return result.recordset[0];
            } catch (err) {
                res.status(500).send("查詢失敗," + err)
            }
        }))
        res.status(200).json(rows)
    })
    .post(async function (req, res) {
        const pool = new sql.ConnectionPool(config);
        const poolConnect = pool.connect();
        await poolConnect;
        try {
            const result = await pool.request()
                .input('stid', sql.VarChar, req.body.stid)
                .input('status', sql.VarChar, req.body.status)
                .input('refStid', sql.VarChar, req.body.refStid)
                .input('swch5', sql.VarChar, req.body.swch5)
                .input('swch6', sql.VarChar, req.body.swch6)
                .input('swch7', sql.VarChar, req.body.swch7)
                .input('swch8', sql.VarChar, req.body.swch8)
                .query(`Update [AIOT].[dbo].[ctrlStation] 
                    set 
                    actSWOnLine = @status,
                    refSWAIOT = @refStid,
                    refSWCh5 = @swch5,
                    refSWCh6 = @swch6,
                    refSWCh7 = @swch7,
                    refSWCh8 = @swch8
                    where STID = @stid`)
            res.status(200).send("更新成功")
        } catch (err) {
            res.status(500).send("更新失敗," + err)
        }
    })
module.exports = router;