import request from "@/utils/request";

// 获取请假列表
export function getVacateListApi(params: any) {
  return request({
    url: "/vacate/list",
    method: "GET",
    params
  })
}

// 审批请假申请
export function auditVacateApi(data: any) {
  return request({
    url: "/vacate/audit",
    method: "POST",
    data
  })
}

// 删除请假申请
export function deleteVacateApi(id: number) {
  return request({
    url: `/vacate/${id}`,
    method: "DELETE"
  })
}

// 获取请假详情
export function getVacateDetailApi(id: number) {
  return request({
    url: `/vacate/detail/${id}`,
    method: "GET"
  })
}

