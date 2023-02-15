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
        let queryGroup = req.query.stid.split(",").join("','");
        queryGroup = "'".concat(queryGroup, "'")
        try {
            const result = await pool.request()
                .query(`SELECT 
                        [STID],
                        [STName_TW],[actSWOnLine]
                        FROM [AIOT].[dbo].[ctrlStation] 
                        where stid in (${queryGroup})`)
            const rows = result.recordset;
            res.status(200).json(rows)
        } catch (err) {
            res.status(500).send("查詢失敗," + err)
        }
    })
    .post(async function (req, res) {
        const pool = new sql.ConnectionPool(config);
        const poolConnect = pool.connect();
        await poolConnect;
        let rows = await Promise.all(req.body.map(async el => {
            try {
                const result = await pool.request()
                    .input('stid', sql.VarChar, el.stid)
                    .input('status', sql.VarChar, el.status)
                    .input('refStid', sql.VarChar, el.refStid)
                    .input('swch5', sql.VarChar, el.swch5)
                    .input('swch6', sql.VarChar, el.swch6)
                    .input('swch7', sql.VarChar, el.swch7)
                    .input('swch8', sql.VarChar, el.swch8)
                    .query(`Update [AIOT].[dbo].[ctrlStation] 
                    set 
                    actSWOnLine = @status,
                    refSWAIOT = @refStid,
                    refSWCh5 = @swch5,
                    refSWCh6 = @swch6,
                    refSWCh7 = @swch7,
                    refSWCh8 = @swch8
                    where STID = @stid`)
                return result;
            } catch (err) {
                res.status(500).send("更新失敗," + err)
            }
            res.status(200).json(rows)
        }))
    })
module.exports = router;