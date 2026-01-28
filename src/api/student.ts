import request from "@/utils/request";

export function getStudentListApi(params:any){
 return request({
  url:"/student/list",
  method:"GET",
  params
 })
}