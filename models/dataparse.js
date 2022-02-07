function StationDataSwitch(Json, Parameter, value1, value2, value3, value4, value5, value6, value7, value8){
    Json.Data.length = 0
    if (Parameter[1]){
        Json.Data.push({"id": "temperature","value": value1,"unit": "℃"})
    }
    if (Parameter[2]){
        Json.Data.push({"id": "humidity","value": value2,"unit": "%"})
    }
    if (Parameter[3]){
        Json.Data.push({"id": "pm10","value": value3,"unit": "mg/m3"})
    }
    if (Parameter[4]){
        Json.Data.push({"id": "pm2_5","value": value4,"unit": "mg/m3"})
    }
    if (Parameter[5]){
        Json.Data.push({"id": "val5","value": value5,"unit": ""})
    }
    if (Parameter[6]){
        Json.Data.push({"id": "tvocsa","value": value6,"unit": ""})
    }
    if (Parameter[7]){
        Json.Data.push({"id": "wind_direct","value": value7,"unit": "degrees"})
    }
    if (Parameter[8]){
        Json.Data.push({"id": "wind_speed","value": value8,"unit": "m/sec"})
    }
    return Json
}


module.exports = {
    StationDataSwitch
}