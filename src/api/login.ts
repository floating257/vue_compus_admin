import request from "@/utils/request";

export function LoginApi(data: any){
  return request({
    url:"/admin/login",
    method:"POST",
    data
  })
}
