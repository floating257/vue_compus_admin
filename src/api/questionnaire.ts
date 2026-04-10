import request from "@/utils/request";

// 获取问卷列表
export function getQuestionnaireListApi(params: any) {
  return request({
    url: "/questionnaire/list",
    method: "GET",
    params
  })
}

// 创建问卷
export function createQuestionnaireApi(data: any) {
  return request({
    url: "/questionnaire/create",
    method: "POST",
    data
  })
}

// 编辑问卷
export function editQuestionnaireApi(data: any) {
  return request({
    url: "/questionnaire/edit",
    method: "POST",
    data
  })
}

// 删除问卷
export function deleteQuestionnaireApi(id: number) {
  return request({
    url: `/questionnaire/${id}`,
    method: "DELETE"
  })
}

// 获取问卷详情
export function getQuestionnaireDetailApi(id: number) {
  return request({
    url: `/questionnaire/detail/${id}`,
    method: "GET"
  })
}

// 更新问卷状态
export function updateQuestionnaireStatusApi(id: number, status: number) {
  return request({
    url: `/questionnaire/status/${id}`,
    method: "POST",
    data: { status }
  })
}

// 获取问卷答案列表
export function getAnswerListApi(params: any) {
  return request({
    url: "/questionnaire/answers",
    method: "GET",
    params
  })
}

// 获取问卷统计数据
export function getQuestionnaireStatisticsApi(id: number) {
  return request({
    url: `/questionnaire/statistics/${id}`,
    method: "GET"
  })
}

