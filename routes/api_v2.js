var express = require("express");
var sql = require("../models/sql_v2");
var Setting = require("../models/settings");
var SQLConfig = require("../apiSQLConfig.json");
var moment = require("moment")
var lodash = require('lodash')
var formidable = require('formidable');
var router = express.Router();
var fs = require("fs");
var zip = require("jszip")
var FileSaver = require('file-saver');
var xl = require("excel4node")
var path = require('path')
var From_Jsene = [];
var commandString = "";
const { constant, indexOf } = require("lodash");
var xml = {
  From_Jsene
};
//AIOT Demo
var demo_sql = require("mssql")
const config = {
  user: 'sa',
  password: 'T-Pd/2H7K+U787QYT',
  server: '192.168.3.212',
  port: 1433
}
var JSESSIONID = null
var isTestMode = true;
//get前置檢查
router.get("/", function (req, res, next) {
  if (isTestMode) JSESSIONID = req.headers["jsessionid"]
  else JSESSIONID = req.cookies.JSESSIONID
  if (JSESSIONID === null) res.send(401)
  else next()
})
//post前置檢查
router.post("/*", function (req, res, next) {
  if (req.path.includes('login') || req.headers["jsessionid"] || req.cookies.JSESSIONID) {
    if (isTestMode) JSESSIONID = req.headers["jsessionid"]
    else JSESSIONID = req.cookies.JSESSIONID
    next()
  } else {
    res.sendStatus(401)
  }
})
// 登入
router.post("/login", function (req, res, next) {
  var commandString = SQLConfig["login"]["Command"];
  if (req.body["UID"] != null && req.body["UPW"] != null) {
    var ReqData = {
      UID: req.body["UID"],
      UPW: req.body["UPW"].toUpperCase(),
      IP:
        req.headers["x-forwarded-for"] ||
        req.connection.remoteAddress ||
        req.socket.remoteAddress ||
        (req.connection.socket ? req.connection.socket.remoteAddress : null),
      Agent: req.headers["user-agent"],
      LogingSuccess: 0
    };
    sql.Login(commandString, ReqData).then(result => {
      if (result != "null") {
        if (result[0]["Is_del"]) {
          ReqData["LogingSuccess"] = 1;
          ReqData['SessionID'] = req.sessionID;
          result[0]['SessionID'] = req.sessionID;
          res.json(result);
        }
        else
          res.status(401).json('帳號已被注銷或超過3個月未登入，請聯繫管理員!!')

      } else {
        commandString = SQLConfig["login"]["account"];
        sql.LoginAccount(commandString, ReqData).then(result => {
          if (result != "null")
            res.status(401).json('密碼錯誤，請重新輸入!!')
          else
            res.status(401).json('查無帳號，請先註冊!!')
        })
      }
      commandString = SQLConfig["login"]["log"];
      sql.LoginLog(commandString, ReqData)
    });
  } else {
    res.status(401).json('請輸入帳號密碼!!')
  }
});
// 登出
router.post("/logout", function (req, res, next) {
  var commandString = SQLConfig["login"]["logout"];
  var ReqData = {
    SessionID: JSESSIONID
  };
  sql.Logout(commandString, ReqData).then(result => {
    if (result) {
      res.sendStatus(200);
    } else {
      res.sendStatus(401);
    }
  })
})
// 登入狀態check
router.post("/check", function (req, res, next) {
  var commandString = SQLConfig["login"]["check"];
  var ReqData = {
    SessionID: JSESSIONID
  };
  sql.LoginCheck(commandString, ReqData).then(result => {
    if (result[0]) {
      result[0]["Time"] = result[0]["Time"].toISOString().replace(/T/, " ").replace(/\..+/, "");
      if ((moment().diff(moment(result[0]["Time"]), 'minute')) < 240) {
        res.sendStatus(200);
      } else {
        res.sendStatus(401);
      }
    } else {
      res.sendStatus(401);
    }
  });
});
// 最新消息
router.get("/news", function (req, res, next) {
  var commandString = SQLConfig["login"]["Command"];
  var ReqData = {
    PJID: "",
    SessionID: JSESSIONID
  };
  CheckAccountPermission(ReqData).then(result => {
    if (result) {
      commandString = SQLConfig["news"]["Command"];
      sql.Select(commandString).then(result => {
        for (var Item of result) {
          Item["NewsContent"] = Item["NewsContent"].split(",");
        }
        res.json(result);
      });
    } else {
      res.sendStatus(401);
    }
  })
});
// 感測器 資訊
router.get("/sensor/info/:stid", function (req, res, next) {
  var commandString = SQLConfig["sensor"]["info"];
  var ReqData = {
    STID: req.params.stid
  };
  if (ReqData.STID.length == 0) {
    res.statusCode = 400;
    res.send("error, null stid");
  } else {
    sql.Info(commandString, ReqData).then(result => {
      if (result != 'null') {
        result.forEach(item => {
          if (item["預計下次更新時間"])
            item["預計下次更新時間"] = item["預計下次更新時間"]
              .toISOString()
              .replace(/T/, " ")
              .replace(/\..+/, "");
        });
        res.json(result[0]);
      } else res.json({});
    });
  }
});
// 感測器 測項
router.get("/sensor/item/:stid", function (req, res, next) {
  var commandString = SQLConfig["sensor"]["pjid"];
  var ReqData = {
    STID: req.params.stid,
    PJID: "",
    SessionID: JSESSIONID
  };
  sql.Info(commandString, ReqData).then(result => {
    if (result != "null") {
      ReqData.PJID = result[0]["PJid"];
      CheckAccountPermission(ReqData).then(result => {
        commandString = SQLConfig["sensor"]["item"];
        if (result) {
          sql.Info(commandString, ReqData).then(result => {
            res.json(result);
          });
        } else {
          res.sendStatus(401);
        }
      });
    } else {
      res.sendStatus(400);
    }
  });
});
// 感測器 最新測值
router.get("/sensor/value/:stid/:pjid", function (req, res, next) {
  var commandString = SQLConfig["sensor"]["pjid"];
  var ReqData = {
    SessionID: JSESSIONID,
    STID: req.params.stid,
    PJID: "",
    Table: ""
  };
  sql.Info(commandString, ReqData).then(result => {
    if (result != "null") {
      ReqData.PJID = result[0]["PJid"];
      CheckAccountPermission(ReqData).then(result => {
        commandString = SQLConfig["sensor"]["table"];
        if (result) {
          sql.Info(commandString, ReqData).then(result => {
            ReqData["Table"] = "JunoDC.dbo." + result[0]["dTable"] + "T01";
            commandString = SQLConfig["sensor"]["value"];
            commandString = commandString.replace(
              "@DATATABLE",
              ReqData["Table"]
            );
            sql.Info(commandString, ReqData).then(result => {
              if (result != "null") {
                if (result[0]["Date_Time"])
                  result[0]["Date_Time"] = result[0]["Date_Time"]
                    .toISOString()
                    .replace(/T/, " ")
                    .replace(/\..+/, "");
                if (result[0]["NextUpdateTime"])
                  result[0]["NextUpdateTime"] = result[0]["NextUpdateTime"]
                    .toISOString()
                    .replace(/T/, " ")
                    .replace(/\..+/, "");
                res.send(result[0]);
              } else {
                res.sendStatus(400);
              }
            });
          });
        } else {
          res.sendStatus(401);
        }
      });
    } else {
      res.sendStatus(400);
    }
  });
});
// 感測器 參數設定紀錄
router.get("/sensor/setting", function (req, res, next) {
  if (req.query.pjid && req.query.stid) {
    var ReqData = {
      STID: req.query.stid,
      PJID: req.query.pjid,
      SessionID: JSESSIONID
    };
    CheckAccountPermission(ReqData).then(result => {
      if (result) {
        var commandString = SQLConfig["sensor"]["settinglogget"];
        sql.Select(commandString, ReqData['STID']).then(result => {
          if (result != "null") {
            var resData = []
            result.forEach(item => {
              if (item["SubmitTime"])
                item["SubmitTime"] = item["SubmitTime"]
                  .toISOString()
                  .replace(/T/, " ")
                  .replace(/\..+/, "");
              var ItemObject = {
                'SubmitTime': item["SubmitTime"],
                'Name': item["Name"],
                'Content': item["Content"].split('!'),
                'ColNo': item["ColNo"].split(','),
                'Parameter': item["Parameter"].split(',')
              }
              var ColNo = []
              ItemObject['ColNo'].forEach(item => {
                ColNo.push(parseInt(item) - 1)
              })
              var ContentStr = ''
              ItemObject.Content.map((el, idx) => {
                let Channel = parseInt(el.substring(2, 4))
                let codeString = el.substring(0, 4)
                let NewStr = ""
                if (el !== "") {
                  if (codeString.includes('CS') && ItemObject.Parameter[Channel]) {
                    ContentStr += ItemObject.Parameter[Channel] + " 寫入記憶體" + ', '
                  }
                  if (codeString.includes('CS') && ItemObject.Parameter[Channel] === undefined) {
                    if (Channel === 4) {
                      ContentStr += "TVOCs寫入記憶體, "
                    }
                  }
                  if (codeString.includes('CT') && ItemObject.Parameter[Channel]) {
                    NewStr = el.replace(el.substring(0, 4), ItemObject.Parameter[Channel] + ' ')
                    NewStr = NewStr.replace('ZV', 'ZV ')
                    NewStr = NewStr.replace('ZC', 'ZC ')
                    NewStr = NewStr.replace('SV', 'SV ')
                    NewStr = NewStr.replace('SC', 'SC ')
                    ContentStr += NewStr + ', '
                  }
                  if (codeString.includes('CT') && ItemObject.Parameter[Channel] === undefined) {
                    if (Channel === 4) {
                      NewStr = el.replace(el.substring(0, 4), "TVOCs ")
                    }
                    NewStr = NewStr.replace('ZV', 'ZV ')
                    NewStr = NewStr.replace('ZC', 'ZC ')
                    NewStr = NewStr.replace('SV', 'SV ')
                    NewStr = NewStr.replace('SC', 'SC ')
                    ContentStr += NewStr + ', '
                  }
                  if (el.includes('ASREPOT')) {
                    ContentStr += el.replace("ASREPOT", "修改更新參數間隔為: ") + " 分鐘,"
                  }
                  if (el.includes('ST')) {
                    ContentStr += el.replace("ST", "寫入測站代碼: ") + ', '
                  }
                  if (el.includes('WS')) {
                    ContentStr += el.replace("WS", "寫入WIFI帳號: ") + ', '
                  }
                  if (el.includes('WP')) {
                    ContentStr += el.replace("WS", "寫入WIFI密碼: ") + ', '
                  }
                  if (el.includes('ASREBOT')) {
                    ContentStr += el.replace("ASREBOT", "重新開機") + ', '
                  }
                }
              })
              // ItemObject['Content'].forEach(item => {
              //   var ChannelStr = item.substring(0, 4)
              //   var Channel = parseInt(item.substring(2, 4))
              //   if (ItemObject['Parameter'][Channel]) {
              //     var NewStr;
              //     if (ChannelStr.includes('CS')) NewStr = ItemObject['Parameter'][Channel] + " 寫入記憶體"
              //     else {
              //       NewStr = item.replace(ChannelStr, ItemObject['Parameter'][Channel] + ' ')
              //       NewStr = NewStr.replace('ZV', 'ZV ')
              //       NewStr = NewStr.replace('ZC', 'ZC ')
              //       NewStr = NewStr.replace('SV', 'SV ')
              //       NewStr = NewStr.replace('SC', 'SC ')
              //     }
              //     ContentStr += NewStr + ', '
              //   }
              //   if (item.includes('ASREPOT')) {
              //     var NewStr = item.replace("ASREPOT", "修改更新參數間隔為: ");
              //     NewStr += " 分鐘"
              //     ContentStr += NewStr + ', '
              //   }
              //   if (item.includes('ST')) {
              //     var NewStr = item.replace("ST", "寫入測站代碼: ");
              //     ContentStr += NewStr + ', '
              //   }
              //   if (item.includes('WS')) {
              //     var NewStr = item.replace("WS", "寫入WIFI帳號: ");
              //     ContentStr += NewStr + ', '
              //   }
              //   if (item.includes('WP')) {
              //     var NewStr = item.replace("WS", "寫入WIFI密碼: ");
              //     ContentStr += NewStr + ', '
              //   }
              //   if (item.includes('ASREBOT')) {
              //     var NewStr = item.replace("ASREBOT", "重新開機");
              //     ContentStr += NewStr + ', '
              //   }
              // })
              if (ContentStr.endsWith(', ')) {
                ContentStr = ContentStr.substring(0, ContentStr.length - 2)
              }
              ItemObject['Content'] = ContentStr
              delete ItemObject.ColNo
              delete ItemObject.Parameter
              resData.push(ItemObject)
            });
            res.send(resData)
          } else {
            res.send([])
          }
        })
      } else {
        res.sendStatus(401);
      }
    });
  } else {
    res.sendStatus(400);
  }
});
// 感測器 參數設定
router.post("/sensor/setting", function (req, res, next) {
  var JsonData = req.body;
  if (Object.keys(req.body).length == 0) {
    res.statusCode = 400;
    res.send("error, null body");
  } else {
    var ReqData = {
      UID: req.headers["uid"],
      STID: JsonData.STID,
      PJID: JsonData.ProjectID,
      SessionID: JSESSIONID
    };
    CheckAccountPermission(ReqData).then(result => {
      if (result) {
        var ProjectID = JsonData.ProjectID;
        var STID = JsonData.STID;
        var Reboot = JsonData.Reboot;
        var Interval = JsonData.Interval;
        var ChangeSTID = JsonData.ChangeSTID;
        var Channel,
          ChannelNumber,
          Type,
          Content = "";
        for (Key in JsonData.Config.Value) {
          Channel = Key.substring(0, 4);
          ChannelNumber = Key.substring(2, 4);
          Type = Key.substring(4, 5);
          if (JsonData.Config.Value[Key])
            Content +=
              "CT" +
              ChannelNumber +
              Type +
              "V" +
              JsonData.Config.Value[Key] +
              "!";
          if (JsonData.Config.Count[Key])
            Content +=
              "CT" +
              ChannelNumber +
              Type +
              "C" +
              JsonData.Config.Count[Key] +
              "!";
        }
        for (Key in JsonData.Config.Wirtten) {
          if (JsonData.Config.Wirtten[Key]) {
            Content += "CS" + Key.substring(2, 4) + "!";
          }
        }
        if (JsonData.Wifi.Account) {
          Content += "WS" + JsonData.Wifi.Account + "!";
        }
        if (JsonData.Wifi.Password) {
          Content += "WP" + JsonData.Wifi.Password + "!";
        }
        if (Interval) {
          Content += "ASREPOT" + Interval + "!";
        }
        if (Reboot) {
          Content += "ASREBOT" + "!";
        }
        if (ChangeSTID) {
          Content += "ST" + ChangeSTID + "!";
        }
        console.log(Content)
        Setting.Write(ProjectID, STID, Content);
        ReqData["Content"] = Content;
        commandString = SQLConfig["sensor"]["settinglog"];
        sql.SettingLog(commandString, ReqData);
        res.sendStatus(200);
      } else {
        res.sendStatus(401);
      }
    });
  }
});
// 感測器 開啟強制上傳 or 開啟強制斷線
router.put("/sensor/switch/:switchname", function (req, res, next) {
  var commandString = SQLConfig["sensor"]["switch"];
  if (
    JSESSIONID &&
    JSESSIONID != null &&
    req.originalUrl.includes("?") &&
    req.params.switchname &&
    req.query.pjid &&
    req.query.stid &&
    req.query.switch
  ) {
    var ReqData = {
      PJID: req.query.pjid.trim(),
      STID: req.query.stid.trim().split(','),
      SwitchName: req.params.switchname,
      Switch: req.query.switch,
      paramNames: [],
      SessionID: JSESSIONID
    };
    for (var STID in ReqData.STID) {
      ReqData['paramNames'].push("@tag" + STID)
    }
    commandString = commandString.replace("@STIDParameter", ReqData['paramNames'])
    switch (ReqData['SwitchName']) {
      default:
        res.sendStatus(400)
      case "fupload":
        commandString = commandString.replace("@SName", "ForceUpload");
      case "fdisconnect":
        commandString = commandString.replace("@SName", "ForceDisconnect");
    }
    CheckAccountPermission(ReqData).then(result => {
      if (result) {
        sql.UpdateSwitch(commandString, ReqData)
          .then(result => {
            if (result && result == "true")
              res.sendStatus(200)
            else
              res.sendStatus(400)
          })
          .catch(err => {
            console.log(err)
            res.statusCode = 400
            res.send(err)
          })
      } else res.sendStatus(401)
    })
  } else {
    res.sendStatus(400);
  }
});
// 事件歷史資料
router.get("/history/:event/:pjid", (req, res, next) => {
  var commandString = '';
  var ReqData = {
    Event: req.params.event,
    PJID: req.params.pjid,
    STID: req.query.stid,
    dateStart: "",
    dateEnd: "",
    SessionID: JSESSIONID
  };
  CheckAccountPermission(ReqData).then(result => {
    if (result) {
      if (req.query.date) {
        ReqData["dateStart"] = req.query.date.split("~")[0];
        ReqData["dateEnd"] = req.query.date.split("~")[1];
      } else {
        ReqData["dateStart"] = DateStr(-12);
        ReqData["dateEnd"] = DateStr();
      }
      if (ReqData.STID) {
        commandString = SQLConfig["history"][ReqData["Event"] + "_STID"];
      } else {
        commandString = SQLConfig["history"][ReqData["Event"] + "_PJID"];
      }

      sql.EventHistory(commandString, ReqData).then(result => {
        if (result != "null") {
          result.forEach(item => {
            if (item["StartDateTime"])
              item["StartDateTime"] = item["StartDateTime"]
                .toISOString()
                .replace(/T/, " ")
                .replace(/\..+/, "");
            if (item["EndDateTime"])
              item["EndDateTime"] = item["EndDateTime"]
                .toISOString()
                .replace(/T/, " ")
                .replace(/\..+/, "");
          });
          res.json(result)
        } else res.json([]);
      })
    } else res.sendStatus(401)
  })
});
// 健康狀態
router.get("/healthy/:healthytype/:pjid", (req, res, next) => {
  var commandString = '';
  var ReqData = {
    Type: req.params.healthytype,
    PJID: req.params.pjid,
    STID: req.query.stid,
    Year: req.query.year,
    Month: req.query.month,
    SessionID: JSESSIONID
  };
  CheckAccountPermission(ReqData).then(result => {
    if (true) {
      commandString = SQLConfig["healthy"][ReqData["Type"] + "_healthy"];
      sql.Healthy(commandString, ReqData).then(result => {
        if (result != "null") {
          result.forEach(item => {
            if (item["StartDateTime"])
              item["StartDateTime"] = item["StartDateTime"]
                .toISOString()
                .replace(/T/, " ")
                .replace(/\..+/, "");
            if (item["EndDateTime"])
              item["EndDateTime"] = item["EndDateTime"]
                .toISOString()
                .replace(/T/, " ")
                .replace(/\..+/, "");
          });
          res.json(result)
        } else res.json([]);
      })
    } else res.sendStatus(401)
  })
});
// 事件
router.get("/:event/:pjid", function (req, res, next) {
  var ProjectID = "%" + req.params.pjid + "%", Event = req.params.event;
  if (Event == 'record') { next(); return }
  var commandString = SQLConfig["event"]["Permission"];
  var ReqData = {
    Event: Event,
    PJID: ProjectID,
    SessionID: JSESSIONID
  };
  var ResData = {
    SensorCounter: 0,
    Offline: []
  };
  CheckAccountPermission(ReqData).then(result => {
    if (result) {
      if (Event == "offline") {
        commandString = SQLConfig["event"]["sensorcounter"];
      } else {
        commandString = SQLConfig["event"][Event];
      }
      ReqData.PJID = ReqData.PJID.replace(/\%/g, "");
      if (ReqData.Event == "alllost") {
        if (ReqData.PJID == "107038")
          commandString = SQLConfig["event"][ReqData.Event + "_" + ReqData.PJID];
        else if (ReqData.PJID == "108023")
          commandString = SQLConfig["event"][ReqData.Event + "_" + ReqData.PJID];
        else
          commandString = ''
      }
      sql.Event(commandString, ReqData).then(result => {
        if (result == "null" && Event != "offline") {
          res.json([]);
        } else {
          if (Event == "offline") {
            ResData["SensorCounter"] = result[0]["SensorCounter"];
            commandString = SQLConfig["event"][Event];
            sql.Event(commandString, ReqData).then(result => {
              if (result == "null") {
                res.json(ResData);
              } else {
                result.forEach(item => {
                  if (item["StartDateTime"])
                    item["StartDateTime"] = item["StartDateTime"]
                      .toISOString()
                      .replace(/T/, " ")
                      .replace(/\..+/, "");
                });
                ResData["Offline"] = result;
                res.json(ResData);
              }
            });
          } else {
            result.forEach(item => {
              if (item["StartDateTime"])
                item["StartDateTime"] = item["StartDateTime"]
                  .toISOString()
                  .replace(/T/, " ")
                  .replace(/\..+/, "");
              if (item["EqualDate"])
                item["EqualDate"] = item["EqualDate"]
                  .toISOString()
                  .replace(/T/, " ")
                  .replace(/\..+/, "");
              if (ReqData['Event'] == 'equal') {
                if (item['Type'] == 'TMP')
                  item['Type'] = '溫度'
                if (item['Type'] == 'HUM')
                  item['Type'] = '濕度'
              }
            });
            res.json(result);
          }
        }
      });
    } else {
      res.sendStatus(401);
    }
  });
});
// 維護紀錄 - 照片取得
router.get("/record/photo", function (req, res, next) {
  if (req.query.type && req.query.type != null && req.query.stid && req.query.stid != null) {
    var ReqData = {
      Type: req.query.type,
      PJID: '',
      STID: req.query.stid.toLocaleUpperCase(),
      IIT: '',
      SessionID: JSESSIONID,
      PhotoList: '',
      BookID: req.query.bookid
    };
    if (ReqData.Type == 'getIIT') {
      var commandString = SQLConfig['record']['checkstid']
      sql.Select(commandString, ReqData.STID).then(result => {
        if (result != 'null') {
          ReqData.IIT = result[0]['IIT']
          res.send('{ "IIT": "' + ReqData.IIT + '"}')
        }
      })
    } else if (ReqData.Type == 'getFile') {
      commandString = SQLConfig['record']['maintainphtotlogget']
      sql.Select(commandString, ReqData.STID).then(result => {
        if (result != 'null') {
          var FileDir = process.cwd() + '\\files\\' + ReqData.STID + '\\'
          if (ReqData.BookID != null)
            FileDir += ReqData.BookID + '\\'
          var ZipFile = new zip();
          var ContentFileList = fs.readdirSync(FileDir)
          if (ContentFileList.length == 0) {
            res.sendStatus(404)
          } else {
            for (var FileName of ContentFileList) {
              if (!FileName.includes('.zip') && !FileName.includes('2020')) {
                ZipFile.file(FileName, fs.readFileSync(FileDir + FileName))
              }
            }
            ZipFile.generateAsync({ type: "nodebuffer" }).then(value => {
              fs.writeFileSync(FileDir + ReqData.STID + '.zip', value)
              res.download(FileDir + ReqData.STID + '.zip', ReqData.STID + '.zip')
            })
          }
        } else {
          res.sendStatus(404)
        }
      })
    }
  }
  else res.sendStatus(400)
})
// 維護紀錄 - 照片上傳
router.post("/record/photo", function (req, res, next) {
  if (req.query.stid && req.query.stid != null) {
    var ReqData = {
      PJID: '',
      STID: req.query.stid.toLocaleUpperCase(),
      SessionID: JSESSIONID,
      PhotoList: '',
      PhotoPath: '',
      BookID: req.query.bookID
    };
    var commandString = SQLConfig["record"]["checkstid"];
    CheckAccountPermission(ReqData).then(result => {
      if (result) {
        sql.Select(commandString, ReqData.STID).then(result => {
          if (result != "null") {
            var form = new formidable.IncomingForm();
            form.parse(req, (err, filds, files) => {
              if (err) {
                return res.send('{"status":500, "message": "' + err + '"}')
              } else {
                commandString = SQLConfig["record"]["maintainphotolog"];
                var commandStringPhoto = SQLConfig["record"]["imgInsert"]
                for (var Key in files) {
                  ReqData.PhotoList += PhotoNameParse(Key) + ','
                }
                ReqData.PhotoPath = Object.values(files).map(el => {
                  return `http://www.jsene.com/iotcentral/api/files/${ReqData.BookID}/${el.path.split('\\').pop()}`
                })
                if (ReqData.PhotoList.endsWith(',')) ReqData.PhotoList = ReqData.PhotoList.substring(0, ReqData.PhotoList.length - 1)
                sql.InsertPhoto(commandStringPhoto, ReqData);
                sql.MaintainPhotoLog(commandString, ReqData);
                return res.send('{"status":200, "message": "照片儲存成功"}')
              }
            })
            form.on('fileBegin', (name, file) => {
              var FileDir = process.cwd() + '\\files\\'
              if (!fs.existsSync(FileDir)) {
                fs.mkdirSync(FileDir)
              }
              FileDir += ReqData.BookID + '\\'
              if (!fs.existsSync(FileDir)) {
                fs.mkdirSync(FileDir)
              }
              // if (ReqData.BookID != null) {
              //   FileDir += ReqData.BookID + '\\'
              //   if (!fs.existsSync(FileDir)) {
              //     fs.mkdirSync(FileDir)
              //   }
              // }
              file.path = FileDir + name + '.' + file.type.split('/')[1]
            })
          } else res.send('{"status":400, "message": "找不到此STID，請檢查SITD是否有誤"}')
        })
      } else return res.send('{"status":401, "message": "登入資訊有誤"}')
    })
  }
  else res.send('{"status":400, "message": "缺少STID"}')
});
// 維護紀錄 - 檢查巡檢紀錄 - 主表檢查
router.post("/record/check", function (req, res, next) {
  var commandString = SQLConfig["record"]["checkInspection"];
  var JsonData = req.body;
  var ReqData = {
    PJID: '',
    STID: JsonData.STID,
    SessionID: JSESSIONID
  };
  CheckAccountPermission(ReqData).then(result => {
    if (result) {
      sql.EventInspection(commandString, ReqData).then(result => {
        if (result != "null") {
          res.json(result)
        } else res.json([]);
      })
    } else {
      res.sendStatus(401);
    }
  })
})
//維護紀錄表-設備型號
router.get("/record/companyProduct", function (req, res, next) {
  const commandString = SQLConfig["record"]["companyProduct"]
  sql.Select(commandString, req.query.stid).then(result => {
    if (result) {
      res.json(result)
    } else {
      res.send("error")
    }
  })
})
// 維護紀錄 - 檢查巡檢紀錄 - 資料更新
router.post("/record/Inspection", function (req, res, next) {
  var commandString = SQLConfig["record"]["result"];
  if (req.body["BookID"] != null) {
    let ReqData = {
      PJID: '',
      ...req.body,
      SessionID: JSESSIONID
    }
    sql.InsertInspection(commandString, ReqData).then(result => {
      if (result) {
        commandString = SQLConfig["record"]["main"];
        sql.UpdateInspection(commandString, ReqData).then(result => {
          if (result) {
            res.sendStatus(200);
          } else {
            res.sendStatus(401);
          }
        })
      } else {
        res.sendStatus(401);
      }
    })

  } else {
    res.sendStatus(401);
  }
});
//覆寫excel，回傳檔案位址
router.route('/getExcel')
  .get((req, res) => {
    let commandString = SQLConfig["record"]["excelEdit"]
    switch (req.query.place) {
      case "107038"://高雄500
        commandString = commandString + "and IIT like '%O30%'";
        break;
      case "108023"://高雄750
        commandString = commandString + "and IIT like '%800%'";
        break;
      case "110011"://雲林
        commandString = commandString + "and (IIT like 'YL%' or IIT like 'TW%' or IIT like 'JS%')";
        break;
      case "108064"://彰化
        commandString = commandString + "and (IIT like '500%' or IIT like '047%' or IIT like 'CG%')";
        break;
    }
    sql.SelectInspection(commandString, req.query).then(result => {
      let value = lodash._.map(result, object =>
        lodash._.omit(object, ['BookID'])
      )
      let data = [];
      for (const i in result) {
        data.push({
          BookID: result[i].BookID,
          result: value[i]
        })
      }
      res.status('200').json(data)
    })
  })
  .post((req, res) => {
    let photo = lodash._.map(req.body.params.data, object =>
      lodash._.pick(object, ['East', 'West', 'South', 'North'])
    )
    const wb = new xl.Workbook();
    let ws = wb.addWorksheet('工作頁1');
    const alignment = {
      horizontal: ['center'],
      vertical: ['center']
    }
    const filedStyle = wb.createStyle({
      font: {
        color: '#333333',
        size: 12,
        bold: true
      },
      alignment
    });
    const CellStyle = wb.createStyle({
      alignment,
      font: {
        color: '#333333',
        size: 10
      }
    })
    ws.row(2).setHeight(40)
    ws.cell(1, 2).string("DeviceID").style(CellStyle)
    ws.cell(1, 3).string("DeviceName").style(CellStyle)
    ws.cell(1, 4).string("StartTime").style(CellStyle)
    for (let i = 0; i < req.body.params.field.length; i++) {
      ws.column(i + 1).setWidth(20)
      ws.cell(2, i + 1).string(req.body.params.field[i]).style(filedStyle)
    }
    for (let i = 0; i < (req.body.params.data.length); i++) {
      ws.row(3 + i).setHeight(200)
      for (let j = 0; j < (Object.keys(req.body.params.data[i]).length) - 4; j++) {
        ws.cell(3 + i, j + 1).string(Object.values(req.body.params.data[i])[j]).style(CellStyle)
      }
      try {
        for (let img = 0; img < 4; img++) {
          ws.addImage({
            path: Object.values(photo[i]).map(el => el.replace('http://www.jsene.com/iotcentral/api', process.cwd()))[img],
            type: 'picture',
            position: {
              type: 'twoCellAnchor',
              from: {
                col: 16 + img,
                colOff: "1mm",
                row: 3 + i,
                rowOff: "1mm"
              },
              to: {
                col: 16 + img,
                colOff: "80mm",
                row: 3 + i,
                rowOff: "80mm"
              }
            }
          })
        }
      } catch (err) {
        console.log(err)
      }
    }
    wb.write(path.resolve() + '/public/text.xlsx', (err, status) => {
      if (err) {
        console.log(err)
        res.status(404)
      } else {
        res.setHeader("content-type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8")
        res.status(200).download("public/text.xlsx")
      }
    })
  })
//更改ModelType值，產生命令檔
router.post('/modelType', function (req, res, next) {
  let content = "";
  if (req.body) {
    content = "MO" + req.body.modelType + "!" + "ASREBOT"
    Setting.Write(req.body.pjid, req.body.stid, content)
    res.json({
      success: true,
      message: "修改成功"
    })
  } else {
    res.json({
      success: false,
      message: "修改失敗"
    })
  }
})
function CheckAccountPermission(ReqData) {
  return new Promise(async resolve => {
    try {
      var commandString = SQLConfig["login"]["permission"];
      var TempReqData = Object.assign({}, ReqData);
      TempReqData.PJID = "%" + TempReqData.PJID + "%";
      sql.Login(commandString, TempReqData).then(result => {
        if (result != "null") {
          ReqData["UID"] = result[0]['ID']
          ReqData["Modify"] = result[0]['ModifyPermissions']
          resolve(true);
        }
        else resolve(false);
      });
    } catch (err) {
      resolve(false);
    }
  });
}
function DateStr(AddHour) {
  var DateNow = new Date(Date.now())
  if (AddHour) DateNow.setHours(DateNow.getHours() + AddHour)
  var Year = DateNow.getFullYear();
  var Month = DateNow.getMonth() + 1;
  var Day = DateNow.getDate();
  var Hour = DateNow.getHours();
  var Minutes = DateNow.getMinutes();
  var indexDateString = Year + "-" + Month + "-" + Day + " " + Hour + ":" + Minutes + ":00";
  return indexDateString;
}
function PhotoNameParse(KeyName) {
  var ReturnStr = ""
  switch (KeyName) {
    case "east":
      ReturnStr = "東方"
      break;
    case "west":
      ReturnStr = "西方"
      break;
    case "south":
      ReturnStr = "南方"
      break;
    case "north":
      ReturnStr = "北方"
      break;
    case "leftCheckBefore":
      ReturnStr = "檢測前現況(放檢測前外箱)"
      break;
    case "leftChecking":
      ReturnStr = "檢測比對中a"
      break;
    case "leftChecked":
      ReturnStr = "檢測完成後"
      break;
    case "rightCheckBefore":
      ReturnStr = "檢測前現況(放檢測前清潔劑)"
      break;
    case "rightChecking":
      ReturnStr = "檢測比對中b"
      break;
    case "rightChecked":
      ReturnStr = "環境復原後"
      break;
  }
  return ReturnStr
}
function SaveFile(path, file) {
  fs.readFile(file.path, (err, data) => {
    if (err) { }
    else {
      fs.exists(path, exists => {
        if (exists) {
          fs.unlink(path, err => {
            if (err) console.log(err)
            else {
              fs.writeFile(path, data, err => {
                if (err) console.log(err)
              })
            }
          })
        } else {
          fs.writeFile(path, data, err => {
            if (err) console.log(err)
          })
        }
      })
    }
  })
}
//測試中，尚未啟用
router.get("/compare", function (req, res, next) {
  var commandString = SQLConfig["record"]["compare"];
  var ReqData = {
    PJID: req.query.PJID,
    STID: req.query.STID,
    Table: "",
    COMID: req.query.ComID,
    dateStart: req.query.dateStart,
    dateEnd: req.query.dateEnd,
    SessionID: JSESSIONID
  };

  switch (ReqData['PJID']) {
    case '107038':
      ReqData["Table"] = 'JunoDC.dbo.S528T01';
      break;
    case '108023':
      ReqData["Table"] = 'JunoDC.dbo.S680T01';
      break;
    case '108055':
      ReqData["Table"] = 'JunoDC.dbo.S620T01';
      break;
    case '108064':
      ReqData["Table"] = 'JunoDC.dbo.S650T01';
      break;
    case '108072':
      ReqData["Table"] = 'JunoDC.dbo.S660T01';
      break;
    case '107041':
      ReqData["Table"] = 'JunoDC.dbo.S532T01';
      break;
    case '107036':
      ReqData["Table"] = 'JunoDC.dbo.S530T01';
      break;
    case '109015':
      ReqData["Table"] = 'JunoDC.dbo.S535T01';
      break;
    case '200209':
      ReqData["Table"] = 'JunoDC.dbo.S200T01';
      break;
    case '999999':
      ReqData["Table"] = 'JunoDC.dbo.S999T01';
      break;
  }

  commandString = commandString.replace(
    /@DATATABLE/g,
    ReqData["Table"]
  );
  // console.log(ReqData);
  sql.CompareRecord(commandString, ReqData).then(result => {
    if (result) {
      res.json(result)
    } else {
      res.sendStatus(401);
    }
  })
});
//一換一
router.post("/record/changing", function (req, res, next) {
  var JsonData = req.body;

  if (Object.keys(req.body).length == 0) {
    res.statusCode = 400;
    res.send("error, null body");
  } else {
    var ReqData = {
      UID: req.headers["uid"],
      PJID: "",
      STID: JsonData.STID,
      ModelType: "",
      Port: "",
      ChangePJID: "",
      ChangeSTID: JsonData.ChangeSTID,
      ChangeModelType: "",
      ChangePort: "",
      SessionID: JSESSIONID
    };
    CheckAccountPermission(ReqData).then(result => {
      if (result && ReqData['Modify'] <= 5) {
        var STID = JsonData.STID;
        var ChangeSTID = JsonData.ChangeSTID;

        var Content = "";

        var commandString = SQLConfig["sensor"]["changinginfo"]
        sql.ChangingInfo(commandString, ReqData).then(result => {
          if (result != "null" && result.length === 2) {
            ReqData["PJID"] = result[0].ProjID;
            ReqData["ModelType"] = result[0].ModelType;
            ReqData["Port"] = result[0].Port;
            ReqData["ChangePJID"] = result[1].ProjID;
            ReqData["ChangeModelType"] = result[1].ModelType;
            ReqData["ChangePort"] = result[1].Port;

            if (ReqData["ChangePJID"]) {
              Content += "PR" + ReqData["ChangePJID"] + "!";
            }
            if (ReqData["ChangeSTID"]) {
              Content += "ST" + ReqData["ChangeSTID"] + "!";
            }
            if (ReqData["ChangePort"]) {
              Content += "PO" + ReqData["ChangePort"] + "!";
            }
            if (ReqData["ChangeModelType"]) {
              Content += ReqData["ChangeModelType"] + "!";
            }
            Content += "ASREBOT" + "!";

            Setting.Write(ReqData["PJID"], STID, Content);
            ReqData["Content"] = Content;

            commandString = SQLConfig["sensor"]["changinglog"];
            sql.ChangingLog(commandString, ReqData);
            res.sendStatus(200);
          }
          else
            res.sendStatus(401);
        })
      } else {
        res.sendStatus(401);
      }
    });
  }
});
//----------------------------------------------------------
//AIOT-JUNO--不同專案
router.route("/AIOT")
  .get(async function (req, res) {
    if (!req.query.stid) {
      res.status(404).send("未接收參數")
    } else {
      const pool = new demo_sql.ConnectionPool(config);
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
    }
  })
  .post(async function (req, res) {
    const pool = new demo_sql.ConnectionPool(config);
    const poolConnect = pool.connect();
    await poolConnect;
    let rows = await Promise.all(req.body.map(async el => {
      try {
        const result = await pool.request()
          .input('stid', demo_sql.VarChar, el.stid)
          .input('status', demo_sql.VarChar, el.status)
          .input('refStid', demo_sql.VarChar, el.refStid)
          .input('swch5', demo_sql.VarChar, el.swch5)
          .input('swch6', demo_sql.VarChar, el.swch6)
          .input('swch7', demo_sql.VarChar, el.swch7)
          .input('swch8', demo_sql.VarChar, el.swch8)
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
//501-高雄500 107038
//502-高雄800 108023
//503-彰化 108064
//504-雲林 110011
//cfgModel=>撈型號決定測項
const TableReturn = (id) => {
  switch (id) { //專案代碼換算表格
    case "107038":
      return `S501`
    case "108023":
      return `S502`
    case "108064":
      return `S503`
    case "110011":
      return `S504`
  }
}
router.put("/AIOT/Station", async (req, res) => {
  const { pjid, stid } = req.query
  const pool = new demo_sql.ConnectionPool(config);
  const poolConnect = pool.connect();
  await poolConnect;
  try {
    const result = await pool.request()
      .query(`SELECT 
      [ProjID]
       ,[STID]
       ,[STName]
       ,[STName_TW]
       ,[STName_CN]
       ,[geoLat]
       ,[geoLng]
   FROM [AIOT].[dbo].[ctrlStation]
   where ProjID = ${pjid}`)
    const rows = result.recordset;
    res.status(200).json(rows)
  } catch (error) {
    res.status(500).send("查詢失敗, " + error)
  }
})
//撈取詳細，預設T01
router.put("/AIOT/Station/data", async (req, res) => {
  const { id, stid, stime, etime, item } = req.query;
  const tableStartT01 = (new Date(stime).getMonth() + 1) < 10 ? new Date(stime).getFullYear() + "0" + (new Date(stime).getMonth() + 1) : new Date(stime).getFullYear() + (new Date(stime).getMonth() + 1).toString()
  const tableEndT01 = (new Date(etime).getMonth() + 1) < 10 ? new Date(etime).getFullYear() + "0" + (new Date(etime).getMonth() + 1) : new Date(etime).getFullYear() + (new Date(etime).getMonth() + 1).toString()
  const sTimeformat = moment(new Date(stime)).utc().format("YYYY-MM-DD HH:mm")
  const eTimeformat = moment(new Date(etime)).utc().format("YYYY-MM-DD HH:mm")
  const pool = new demo_sql.ConnectionPool(config);
  const poolConnect = pool.connect();
  await poolConnect;
  if (stime === 'Invalid Date' || etime === 'Invalid Date') {
    res.status(404).send("錯誤的日期格式")
    return
  }
  const getSQL = async (stid) => {
    let sqlItem;
    try {
      const result = await pool.request()
        .query(`SELECT  
         [ParID1]
        ,[ParID2]
        ,[ParID3]
        ,[ParID4]
        ,[ParID5]
        ,[ParID6]
        ,[ParID7]
        ,[ParID8]
    FROM [AIOT].[dbo].[cfgModel] inner join  
    [AIOT].[dbo].[ctrlStation] on [AIOT].[dbo].[cfgModel].Model =[AIOT].[dbo].[ctrlStation].Model where STID ='${stid}'`)
      sqlItem = result.recordset;
    } catch (error) {
      console.log("測項撈取錯誤", error)
      res.status(500).json({ success: false, error: "測項撈取失敗," + error })
    }
    return {
      item: Object.values(sqlItem[0]).filter(el => el !== null),
      value: Object.keys(sqlItem[0])
        .filter(el => sqlItem[0][el] !== null)
        .map(el => el.replace("ParID", "Value"))
    }
  }
  //判斷測項
  if (item === "T01") {
    getSQL(stid).then(async response => {
      const { item: items, value } = response
      const values = value.map((el, idx) => el + " as " + items[idx]).join()
      let sqlString = "";
      //跨月
      if (new Date(stime).getMonth() !== new Date(etime).getMonth()) {
        sqlString = `SELECT convert(varchar, Date_Time,20) as Date_Time,${values} FROM [AIOT].[dbo].[${TableReturn(id)}${item}_${tableStartT01}] 
                  where Date_Time >= '${sTimeformat}' and
                  STID='${stid}'
                  union all
                  SELECT convert(varchar, Date_Time,20) as Date_Time, ${values} FROM [AIOT].[dbo].[${TableReturn(id)}${item}_${tableEndT01}] 
                  where Date_Time <= '${eTimeformat}' and 
                  STID='${stid}'
                  `
      } else {
        sqlString = `SELECT convert(varchar, Date_Time,20) as Date_Time, ${values} FROM [AIOT].[dbo].[${TableReturn(id)}${item}_${tableStartT01}] 
                  where STID = '${stid}'and 
                  Date_Time >= '${sTimeformat}' and
                  Date_Time <= '${eTimeformat}'`
      }
      try {
        const result = await pool.request()
          .query(sqlString)
        const rows = result.recordset;
        let data = {}
        if (rows.length === 0) {
          res.status(404).json({ success: false, error: "查無任何資料，請更改查詢條件" })
        } else {
          const keys = Object.keys(rows[0])
          for (let i = 0; i < keys.length; i++) {
            data[keys[i]] = rows.map(el => el[keys[i]])
          }
          res.status(200).json({ success: true, data: data })
        }
      } catch (error) {
        console.log("測值撈取錯誤", error)
        res.status(500).json({ success: false, error: "測值撈取失敗," + error })
      }
    })
  } else {
    getSQL(stid).then(async (response) => {
      const { item: items, value } = response
      const values = value.map((el, idx) => el + " as " + items[idx]).join()
      let sqlString = `SELECT TOP 100  convert(varchar, Date_Time,20) as Date_Time,${values} 
                       FROM [AIOT].[dbo].[S503T05_2023]
                       where STID='${stid}'`;
      try {
        const result = await pool.request()
          .query(sqlString)
        const rows = result.recordset;
        if (rows.length === 0) {
          res.status(404).json({ success: false, error: "查無任何資料，請更改查詢條件" })
        } else {
          res.status(200).json({ success: true, data: rows })
        }
      } catch (error) {
        console.log(error)
        res.status(500).json({ success: false, error })
      }
    })
  }
})
module.exports = router;


