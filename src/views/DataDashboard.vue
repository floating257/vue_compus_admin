<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import 'echarts-gl'
import { getDashboardBoardApi } from '@/api/dashboard'
import { ElMessage } from 'element-plus'

const router = useRouter()

const CURRENT_MAJOR = '2022级土木工程1班'
const FORUM_TAG_MAP: Record<number, string> = {
  0: '全部',
  1: '技术',
  2: '求助',
  3: '交易'
}

const FALLBACK_GENDER = [
  { name: '男生', count: 0 },
  { name: '女生', count: 0 }
]
const FALLBACK_VACATE = [
  { name: '事假', count: 0 },
  { name: '病假', count: 0 },
  { name: '其他', count: 0 }
]
const FALLBACK_FORUM = [
  { name: '技术', count: 0 },
  { name: '求助', count: 0 },
  { name: '交易', count: 0 }
]
const FALLBACK_HOMETOWN = [
  { name: '北京', count: 0 },
  { name: '上海', count: 0 },
  { name: '广东', count: 0 },
  { name: '湖北', count: 0 },
  { name: '四川', count: 0 }
]

// 图表实例
const leftTopChart = ref<echarts.ECharts>()
const leftBottomChart = ref<echarts.ECharts>()
const centerChart = ref<echarts.ECharts>()
const rightTopChart = ref<echarts.ECharts>()
const rightBottomChart = ref<echarts.ECharts>()
const chinaMapLoaded = ref(false)

// 当前时间
const currentTime = ref('')

// 更新时间
const updateTime = () => {
  const now = new Date()
  currentTime.value = now.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

const normalizeCount = (value: unknown) => {
  const num = Number(value)
  return Number.isFinite(num) ? num : 0
}

const normalizeGenderDistribution = (list: any[] = []) => {
  const source = Array.isArray(list) && list.length ? list : FALLBACK_GENDER
  const genderMap = new Map<string, number>([
    ['男生', 0],
    ['女生', 0]
  ])

  source.forEach((item: any) => {
    const rawName = item?.name || item?.gender || item?.label || ''
    const count = normalizeCount(item?.count ?? item?.value ?? item?.total)

    if (String(rawName).includes('男')) {
      genderMap.set('男生', genderMap.get('男生')! + count)
    } else if (String(rawName).includes('女')) {
      genderMap.set('女生', genderMap.get('女生')! + count)
    }
  })

  return Array.from(genderMap.entries()).map(([name, count]) => ({ name, count }))
}

const normalizeForumDistribution = (list: any[] = []) => {
  const source = Array.isArray(list) && list.length ? list : FALLBACK_FORUM
  return source.map((item: any) => {
    const tag = Number(item?.tag)
    return {
      name: item?.name || item?.typeName || item?.label || FORUM_TAG_MAP[tag] || `类型${tag || ''}`,
      count: normalizeCount(item?.count ?? item?.value ?? item?.total)
    }
  })
}

const normalizeVacateDistribution = (list: any[] = []) => {
  const source = Array.isArray(list) && list.length ? list : FALLBACK_VACATE
  return source.map((item: any) => ({
    name: item?.name || item?.type || item?.label || '未分类',
    count: normalizeCount(item?.count ?? item?.value ?? item?.total)
  }))
}

const normalizeHometownDistribution = (list: any[] = []) => {
  const source = Array.isArray(list) && list.length ? list : FALLBACK_HOMETOWN
  return source.map((item: any) => ({
    name: String(item?.name || item?.province || item?.label || '').replace(/省|市|壮族自治区|回族自治区|维吾尔自治区|自治区|特别行政区/g, ''),
    count: normalizeCount(item?.count ?? item?.value ?? item?.total)
  }))
}

const normalizeDashboardData = (data: any = {}) => {
  const genderDistribution = normalizeGenderDistribution(
    data?.genderDistribution || data?.genderRatio || data?.genderData
  )
  const forumTypeDistribution = normalizeForumDistribution(
    data?.forumTypeDistribution || data?.forumDistribution || data?.forumData
  )
  const vacateByType = normalizeVacateDistribution(
    data?.vacateByType || data?.leaveTypeDistribution || data?.vacateTypeData
  )
  const hometownDistribution = normalizeHometownDistribution(
    data?.hometownDistribution || data?.studentSourceDistribution || data?.originDistribution
  )

  return {
    studentTotal: normalizeCount(data?.studentTotal),
    questionnaireTotal: normalizeCount(data?.questionnaireTotal),
    forumTotal: normalizeCount(data?.forumTotal),
    vacateTotal: normalizeCount(data?.vacateTotal),
    currentMajor: data?.currentMajor || CURRENT_MAJOR,
    genderDistribution,
    forumTypeDistribution,
    vacateByType,
    hometownDistribution
  }
}

// 统计数据
const dashboardData = ref<any>(normalizeDashboardData())

const getPieSeriesData = () => {
  const data = dashboardData.value.genderDistribution || []
  return data.length
    ? data.map((item: any) => ({ name: item.name, value: item.count }))
    : [
        { name: '男生', value: 0 },
        { name: '女生', value: 0 }
      ]
}

const getForumBarData = () => {
  const data = dashboardData.value.forumTypeDistribution || []
  return {
    labels: data.map((item: any) => item.name),
    values: data.map((item: any) => item.count)
  }
}

const getVacateBarData = () => {
  const data = dashboardData.value.vacateByType || []
  const max = Math.max(...data.map((item: any) => Number(item.count) || 0), 0)
  return {
    labels: data.map((item: any) => item.name),
    values: data.map((item: any) => item.count),
    max
  }
}

const getVacatePieSeriesData = () => {
  const data = dashboardData.value.vacateByType || []
  return data.length
    ? data.map((item: any) => ({ name: item.name, value: item.count }))
    : [
        { name: '事假', value: 0 },
        { name: '病假', value: 0 },
        { name: '其他', value: 0 }
      ]
}

const getHometownMapData = () => {
  const data = dashboardData.value.hometownDistribution || []
  return data.map((item: any) => ({
    name: item.name,
    value: item.count
  }))
}

const ensureChinaMap = async () => {
  if (chinaMapLoaded.value) return true

  try {
    const response = await fetch('/china.json')
    const geoJson = await response.json()
    echarts.registerMap('china', geoJson as any)
    chinaMapLoaded.value = true
    return true
  } catch (error) {
    console.error('中国地图加载失败', error)
    ElMessage.error('中国地图加载失败')
    return false
  }
}

// 加载数据
const loading = ref(false)
const loadDashboardData = async () => {
  loading.value = true
  try {
    const res = await getDashboardBoardApi()
    if (res.code === 1000) {
      dashboardData.value = normalizeDashboardData(res.data)
      setTimeout(() => {
        initCharts()
      }, 100)
    } else {
      ElMessage.error(res.message || '获取统计数据失败')
      dashboardData.value = normalizeDashboardData()
      initCharts()
    }
  } catch (error) {
    console.error('获取统计数据失败', error)
    ElMessage.error('获取统计数据失败')
    dashboardData.value = normalizeDashboardData()
    initCharts()
  } finally {
    loading.value = false
  }
}

// 返回管理后台
const goBack = () => {
  router.push('/')
}

// 左上 - 男女比例扇形图
const initLeftTopChart = () => {
  const chartDom = document.getElementById('leftTopChart')
  if (!chartDom) return

  if (!leftTopChart.value) {
    leftTopChart.value = echarts.init(chartDom)
  }

  const pieData = getPieSeriesData()
  const total = pieData.reduce((sum, item) => sum + Number(item.value || 0), 0)

  leftTopChart.value.setOption({
    backgroundColor: 'transparent',
    animationDuration: 1200,
    animationEasing: 'cubicOut',
    title: {
      text: '班级男女比例',
      subtext: dashboardData.value.currentMajor,
      left: 'center',
      top: 0,
      textStyle: {
        color: '#eef8ff',
        fontSize: 19,
        fontWeight: 'bold'
      },
      subtextStyle: {
        color: 'rgba(195, 226, 255, 0.82)',
        fontSize: 12,
        lineHeight: 18
      }
    },
    tooltip: {
      trigger: 'item',
      formatter: '{b}<br/>人数：{c}人<br/>占比：{d}%'
    },
    legend: {
      bottom: 2,
      icon: 'roundRect',
      itemWidth: 14,
      itemHeight: 10,
      itemGap: 18,
      textStyle: {
        color: '#dff0ff',
        fontSize: 12,
        padding: [0, 8, 0, 8]
      }
    },
    color: ['#5ec8ff', '#ff8bc2'],
    series: [
      {
        name: '男女比例',
        type: 'pie',
        radius: ['40%', '60%'],
        center: ['50%', '53%'],
        startAngle: 90,
        avoidLabelOverlap: true,
        roseType: false,
        animationType: 'scale',
        animationDuration: 1200,
        itemStyle: {
          borderColor: '#08131f',
          borderWidth: 6,
          borderRadius: 14,
          shadowBlur: 18,
          shadowColor: 'rgba(94, 200, 255, 0.18)'
        },
        label: {
          show: true,
          color: '#f7fbff',
          fontSize: 12,
          fontWeight: 600,
          formatter: '{name|{b}}\n{value|{c}人  {d}%}',
          rich: {
            name: {
              color: '#f7fbff',
              fontSize: 12,
              lineHeight: 18,
              fontWeight: 600
            },
            value: {
              color: '#c7def7',
              fontSize: 11,
              lineHeight: 16
            }
          }
        },
        emphasis: {
          scale: true,
          scaleSize: 8
        },
        data: pieData
      },
      {
        name: '内圈氛围',
        type: 'pie',
        radius: ['31%', '37%'],
        center: ['50%', '53%'],
        silent: true,
        animation: false,
        label: {
          show: false
        },
        labelLine: {
          show: false
        },
        data: [
          {
            value: 1,
            itemStyle: {
              color: 'rgba(94, 200, 255, 0.16)'
            }
          },
          {
            value: 1,
            itemStyle: {
              color: 'rgba(255, 139, 194, 0.14)'
            }
          }
        ]
      }
    ],
    graphic: [
      {
        type: 'group',
        left: 'center',
        top: '41%',
        children: [
          {
            type: 'text',
            left: -15,
            top: -6,
            style: {
              text: `${total}`,
              fill: '#ffffff',
              fontSize: 30,
              fontWeight: 700,
              textAlign: 'center'
            }
          },
          {
            type: 'text',
            left: -26,
            top: 36,
            style: {
              text: '班级总人数',
              fill: 'rgba(207, 229, 249, 0.82)',
              fontSize: 12,
              textAlign: 'center'
            }
          }
        ]
      }
    ]
  })
}

// 左下 - 论坛类型柱形图
const initLeftBottomChart = () => {
  const chartDom = document.getElementById('leftBottomChart')
  if (!chartDom) return

  if (!leftBottomChart.value) {
    leftBottomChart.value = echarts.init(chartDom)
  }

  const { labels, values } = getForumBarData()

  leftBottomChart.value.setOption({
    backgroundColor: 'transparent',
    animationDuration: 900,
    animationEasing: 'cubicOut',
    title: {
      text: '论坛类型分布',
      subtext: '当前系统学生发帖统计',
      left: 'center',
      top: 10,
      textStyle: {
        color: '#d7f9ff',
        fontSize: 18,
        fontWeight: 'bold'
      },
      subtextStyle: {
        color: 'rgba(120, 220, 255, 0.78)'
      }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      top: 80,
      left: 40,
      right: 20,
      bottom: 40
    },
    xAxis: {
      type: 'category',
      data: labels,
      axisLine: {
        lineStyle: {
          color: 'rgba(120, 220, 255, 0.45)'
        }
      },
      axisLabel: {
        color: '#bdefff'
      }
    },
    yAxis: {
      type: 'value',
      splitLine: {
        lineStyle: {
          color: 'rgba(120, 220, 255, 0.12)'
        }
      },
      axisLabel: {
        color: '#bdefff'
      }
    },
    series: [
      {
        name: '帖子数',
        type: 'bar',
        barWidth: 28,
        data: values,
        showBackground: true,
        backgroundStyle: {
          color: 'rgba(255, 255, 255, 0.05)',
          borderRadius: [8, 8, 0, 0]
        },
        animationDelay: (idx: number) => idx * 140,
        animationDuration: 900,
        animationEasing: 'elasticOut',
        animationDelayUpdate: (idx: number) => idx * 80,
        itemStyle: {
          borderRadius: [8, 8, 0, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#2ff3e0' },
            { offset: 1, color: '#157bff' }
          ])
        }
      }
    ]
  })
}

// 中间 - 中国地图
const initCenterChart = async () => {
  const chartDom = document.getElementById('centerChart')
  if (!chartDom) return

  if (!centerChart.value) {
    centerChart.value = echarts.init(chartDom)
  }

  const mapReady = await ensureChinaMap()
  if (!mapReady) return

  const mapData = getHometownMapData()
  const maxValue = Math.max(...mapData.map((item: any) => Number(item.value) || 0), 10)

  centerChart.value.setOption({
    backgroundColor: 'transparent',
    animationDuration: 1400,
    animationEasing: 'cubicOut',
    title: {
      text: '中国地区分布图',
      subtext: '智电学院各地区学生人数',
      left: 'center',
      top: 18,
      textStyle: {
        color: '#eaf7ff',
        fontSize: 22,
        fontWeight: 'bold'
      },
      subtextStyle: {
        color: 'rgba(159, 221, 255, 0.72)',
        fontSize: 12
      }
    },
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(4, 20, 38, 0.9)',
      borderColor: 'rgba(79, 208, 255, 0.4)',
      textStyle: {
        color: '#eef9ff'
      },
      formatter: (params: any) => {
        const count = Number(params?.value || 0)
        return `${params.name}<br/>学生数：${count}人`
      }
    },
    visualMap: {
      min: 0,
      max: maxValue,
      calculable: false,
      orient: 'vertical',
      right: 28,
      bottom: 42,
      text: ['高', '低'],
      textStyle: {
        color: '#bfe8ff'
      },
      inRange: {
        color: ['#143b63', '#1f7bb6', '#33d5ff', '#8af5ff']
      },
      itemWidth: 12,
      itemHeight: 96
    },
    geo: {
      map: 'china',
      roam: true,
      zoom: 1.08,
      top: 88,
      label: {
        show: true,
        color: 'rgba(214, 240, 255, 0.58)',
        fontSize: 10
      },
      itemStyle: {
        areaColor: '#0b2744',
        borderColor: '#4fd0ff',
        borderWidth: 1,
        shadowColor: 'rgba(30, 174, 255, 0.22)',
        shadowBlur: 18
      },
      emphasis: {
        label: {
          color: '#ffffff'
        },
        itemStyle: {
          areaColor: '#1c6aa0'
        }
      },
      regions: [
        {
          name: '南海诸岛',
          itemStyle: {
            areaColor: 'rgba(11, 39, 68, 0.35)',
            borderColor: 'rgba(79, 208, 255, 0.25)'
          },
          label: {
            show: false
          }
        }
      ]
    },
    series: [
      {
        name: '生源地学生数',
        type: 'map',
        geoIndex: 0,
        map: 'china',
        data: mapData
      }
    ],
    graphic: [
      {
        type: 'group',
        left: 34,
        top: 34,
        children: [
          {
            type: 'rect',
            shape: {
              width: 220,
              height: 92,
              r: 14
            },
            style: {
              fill: 'rgba(7, 31, 55, 0.72)',
              stroke: 'rgba(79, 208, 255, 0.28)',
              lineWidth: 1
            }
          },
          {
            type: 'text',
            left: 18,
            top: 16,
            style: {
              text: '生源地统计',
              fill: '#d9f4ff',
              fontSize: 14,
              fontWeight: 700
            }
          },
          {
            type: 'text',
            left: 18,
            top: 42,
            style: {
              text: `当前专业：${dashboardData.value.currentMajor}`,
              fill: 'rgba(211, 236, 255, 0.82)',
              fontSize: 12
            }
          },
          {
            type: 'text',
            left: 18,
            top: 64,
            style: {
              text: `在读学生：${dashboardData.value.studentTotal} 人`,
              fill: 'rgba(211, 236, 255, 0.82)',
              fontSize: 12
            }
          }
        ]
      }
    ]
  })
}

// 右上 - 请假类型柱形图
const initRightTopChart = () => {
  const chartDom = document.getElementById('rightTopChart')
  if (!chartDom) return

  if (!rightTopChart.value) {
    rightTopChart.value = echarts.init(chartDom)
  }

  const { labels, values, max } = getVacateBarData()

  rightTopChart.value.setOption({
    backgroundColor: 'transparent',
    animationDuration: 900,
    animationEasing: 'cubicOut',
    title: {
      text: '请假类型统计',
      subtext: '横向展示请假人数',
      left: 'center',
      top: 10,
      textStyle: {
        color: '#f6f1e8',
        fontSize: 18,
        fontWeight: 'bold'
      },
      subtextStyle: {
        color: 'rgba(208, 199, 188, 0.76)'
      }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      top: 88,
      left: 84,
      right: 34,
      bottom: 42
    },
    xAxis: {
      type: 'value',
      name: '请假人数',
      minInterval: 1,
      max: max > 0 ? max : 5,
      splitNumber: max > 5 ? Math.min(max, 6) : 5,
      nameTextStyle: {
        color: '#cdc1b4',
        padding: [10, 0, 0, 0]
      },
      splitLine: {
        lineStyle: {
          color: 'rgba(151, 126, 112, 0.12)'
        }
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(151, 126, 112, 0.38)'
        }
      },
      axisLabel: {
        color: '#e8ddd1'
      }
    },
    yAxis: {
      type: 'category',
      data: labels,
      name: '请假类型',
      nameTextStyle: {
        color: '#cdc1b4',
        padding: [0, 0, 16, 0]
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(151, 126, 112, 0.38)'
        }
      },
      axisLabel: {
        color: '#e8ddd1'
      }
    },
    series: [
      {
        name: '请假人数',
        type: 'bar',
        barWidth: 18,
        data: values,
        showBackground: true,
        backgroundStyle: {
          color: 'rgba(255, 248, 236, 0.05)',
          borderRadius: [0, 10, 10, 0]
        },
        animationDelay: (idx: number) => idx * 160,
        animationDuration: 900,
        animationEasing: 'cubicOut',
        animationDelayUpdate: (idx: number) => idx * 100,
        itemStyle: {
          borderRadius: [0, 10, 10, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#6f6a8f' },
            { offset: 1, color: '#d48f73' }
          ]),
          shadowBlur: 12,
          shadowColor: 'rgba(111, 106, 143, 0.25)'
        },
        label: {
          show: false
        }
      }
    ]
  })
}

// 右下 - 请假类型圆形占比图
const initRightBottomChart = () => {
  const chartDom = document.getElementById('rightBottomChart')
  if (!chartDom) return

  if (!rightBottomChart.value) {
    rightBottomChart.value = echarts.init(chartDom)
  }

  const pieData = getVacatePieSeriesData()
  const total = pieData.reduce((sum, item) => sum + Number(item.value || 0), 0)

  rightBottomChart.value.setOption({
    backgroundColor: 'transparent',
    animationDuration: 1200,
    animationEasing: 'cubicOut',
    title: {
      text: '请假类型占比',
      subtext: '圆形占比统计图',
      left: 'center',
      top: 10,
      textStyle: {
        color: '#d7f9ff',
        fontSize: 18,
        fontWeight: 'bold'
      },
      subtextStyle: {
        color: 'rgba(120, 220, 255, 0.78)',
        fontSize: 12
      }
    },
    tooltip: {
      trigger: 'item',
      formatter: '{b}<br/>人数：{c}人<br/>占比：{d}%'
    },
    color: ['#ffd166', '#ff7b54', '#7b61ff', '#00d4ff', '#2ff3e0'],
    series: [
      {
        name: '请假类型占比',
        type: 'pie',
        radius: ['40%', '64%'],
        center: ['50%', '57%'],
        startAngle: 90,
        avoidLabelOverlap: true,
        animationType: 'scale',
        animationDuration: 1200,
        itemStyle: {
          borderColor: '#001428',
          borderWidth: 4,
          shadowBlur: 18,
          shadowColor: 'rgba(255, 209, 102, 0.18)'
        },
        label: {
          show: false
        },
        labelLine: {
          show: false
        },
        emphasis: {
          scale: true,
          scaleSize: 6
        },
        data: pieData
      }
    ],
    graphic: [
      {
        type: 'group',
        left: 'center',
        top: '48%',
        children: [
          {
            type: 'text',
            left: 0,
            top: -10,
            style: {
              text: `${total}`,
              fill: '#ffffff',
              fontSize: 22,
              fontWeight: 700,
              textAlign: 'center'
            }
          },
          {
            type: 'text',
            left: -24,
            top: 18,
            style: {
              text: '请假总数',
              fill: 'rgba(255, 241, 201, 0.78)',
              fontSize: 16,
              textAlign: 'center'
            }
          }
        ]
      }
    ]
  })
}

// 初始化所有图表
const initCharts = () => {
  initLeftTopChart()
  initLeftBottomChart()
  initCenterChart()
  initRightTopChart()
  initRightBottomChart()
}

// 窗口大小改变时重新渲染图表
const handleResize = () => {
  leftTopChart.value?.resize()
  leftBottomChart.value?.resize()
  centerChart.value?.resize()
  rightTopChart.value?.resize()
  rightBottomChart.value?.resize()
}

let timer: number | undefined

onMounted(() => {
  updateTime()
  timer = window.setInterval(updateTime, 1000)

  // 加载数据
  loadDashboardData()

  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)

  if (timer) {
    clearInterval(timer)
  }

  leftTopChart.value?.dispose()
  leftBottomChart.value?.dispose()
  centerChart.value?.dispose()
  rightTopChart.value?.dispose()
  rightBottomChart.value?.dispose()
})
</script>

<template>
  <div class="data-dashboard" v-loading="loading">
    <!-- 头部区域 -->
    <div class="header-area">
      <!-- 左侧：返回按钮 + 统计数据 -->
      <div class="left-stats">
        <el-button type="primary" @click="goBack" class="back-btn">
          <el-icon style="margin-right: 5px"><ArrowLeft /></el-icon>
          返回管理后台
        </el-button>
        <div class="stat-item">
          <span class="stat-label">学生总数</span>
          <span class="stat-value">{{ dashboardData.studentTotal }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">问卷总数</span>
          <span class="stat-value">{{ dashboardData.questionnaireTotal }}</span>
        </div>
      </div>

      <!-- 中间倒梯形标题 -->
      <div class="center-trapezoid">
        <div class="trapezoid-title">数据看板</div>
        <div class="trapezoid-time">{{ currentTime }}</div>
      </div>

      <!-- 右侧统计数据 -->
      <div class="right-stats">
        <div class="stat-item">
          <span class="stat-label">论坛帖子</span>
          <span class="stat-value">{{ dashboardData.forumTotal }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">请假申请</span>
          <span class="stat-value">{{ dashboardData.vacateTotal }}</span>
        </div>
      </div>
    </div>

    <!-- 图表展示区域 -->
    <div class="charts-area">
      <!-- 左侧图表区域 -->
      <div class="left-section">
        <div class="chart-box">
          <div id="leftTopChart" class="chart"></div>
        </div>
        <div class="chart-box">
          <div id="leftBottomChart" class="chart"></div>
        </div>
      </div>

      <!-- 中间大图表区域 -->
      <div class="center-section">
        <div class="chart-box chart-box--map">
          <div id="centerChart" class="chart"></div>
        </div>
      </div>

      <!-- 右侧图表区域 -->
      <div class="right-section">
        <div class="chart-box">
          <div id="rightTopChart" class="chart"></div>
        </div>
        <div class="chart-box">
          <div id="rightBottomChart" class="chart"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="less" scoped>
.data-dashboard {
  width: 100%;
  min-height: 100vh;
  background: #001428;
  background-image:
    radial-gradient(circle at 20% 50%, rgba(0, 212, 255, 0.05) 0%, transparent 50%),
    radial-gradient(circle at 80% 80%, rgba(0, 136, 255, 0.05) 0%, transparent 50%);
  padding: 0 20px;
  overflow: hidden;
  box-sizing: border-box;

  // 头部区域
  .header-area {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
    height: 60px;
    padding-top: 20px;

    .left-stats,
    .right-stats {
      display: flex;
      gap: 30px;
      align-items: center;

      .back-btn {
        background: rgba(0, 212, 255, 0.15);
        border: 2px solid rgba(0, 212, 255, 0.5);
        color: #00d4ff;
        font-weight: 600;
        font-size: 14px;
        padding: 10px 20px;
        height: auto;
        border-radius: 8px;
        backdrop-filter: blur(10px);
        box-shadow:
          0 0 20px rgba(0, 212, 255, 0.2),
          inset 0 0 10px rgba(0, 212, 255, 0.1);
        transition: all 0.3s ease;

        &:hover {
          background: rgba(0, 212, 255, 0.25);
          border-color: #00d4ff;
          color: #00ffcc;
          transform: translateY(-2px);
          box-shadow:
            0 4px 25px rgba(0, 212, 255, 0.4),
            inset 0 0 15px rgba(0, 212, 255, 0.2);
        }

        &:active {
          transform: translateY(0);
        }
      }

      .stat-item {
        display: flex;
        align-items: center;
        gap: 10px;

        .stat-label {
          font-size: 14px;
          color: rgba(0, 212, 255, 0.7);
          font-weight: 400;
        }

        .stat-value {
          font-size: 24px;
          font-weight: bold;
          color: #00d4ff;
          font-family: 'Arial', sans-serif;
          text-shadow: 0 0 10px rgba(0, 212, 255, 0.6);
        }
      }
    }

    // 中间倒梯形
    .center-trapezoid {
      position: relative;
      left: -100px;
      width: 240px;
      height: 60px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;

      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(180deg,
          rgba(0, 212, 255, 0.15) 0%,
          rgba(0, 136, 255, 0.1) 100%);
        clip-path: polygon(0% 0%, 100% 0%, 85% 100%, 15% 100%);
        border: 2px solid rgba(0, 212, 255, 0.5);
        box-shadow:
          0 0 15px rgba(0, 212, 255, 0.3),
          inset 0 0 15px rgba(0, 212, 255, 0.1);
      }

      &::after {
        content: '';
        position: absolute;
        top: -2px;
        left: -2px;
        right: -2px;
        bottom: -2px;
        background: linear-gradient(90deg,
          transparent 30%,
          rgba(0, 212, 255, 0.4) 50%,
          transparent 70%);
        clip-path: polygon(0% 0%, 100% 0%, 85% 100%, 15% 100%);
        animation: borderFlow 3s linear infinite;
        z-index: -1;
      }

      .trapezoid-title {
        position: relative;
        z-index: 1;
        font-size: 20px;
        font-weight: bold;
        color: #00d4ff;
        text-shadow: 0 0 10px rgba(0, 212, 255, 0.8);
        letter-spacing: 4px;
        margin-bottom: 5px;
      }

      .trapezoid-time {
        position: relative;
        z-index: 1;
        font-size: 12px;
        color: rgba(0, 212, 255, 0.7);
        font-family: 'Courier New', monospace;
      }
    }
  }

  // 图表展示区域
  .charts-area {
    display: grid;
    grid-template-columns: 400px 1fr 400px;
    grid-template-rows: 1fr;
    gap: 20px;
    height: calc(100vh - 120px);
    min-height: 600px;

    // 左侧区域
    .left-section {
      display: grid;
      grid-template-rows: 1fr 1.2fr;
      gap: 20px;
    }

    // 中间区域
    .center-section {
      display: flex;

      .chart-box--map {
        background:
          radial-gradient(circle at 50% 45%, rgba(47, 243, 224, 0.08) 0%, transparent 35%),
          linear-gradient(180deg, rgba(10, 31, 53, 0.86) 0%, rgba(4, 16, 30, 0.96) 100%);

        &::after {
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          border: none;
          border-radius: 0;
          background:
            linear-gradient(rgba(79, 208, 255, 0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(79, 208, 255, 0.04) 1px, transparent 1px);
          background-size: 36px 36px;
          opacity: 0.8;
        }

        .chart {
          z-index: 2;
        }
      }
    }

    // 右侧区域
    .right-section {
      display: grid;
      grid-template-rows: 1fr 1.2fr;
      gap: 20px;
    }

    // 统一的图表盒子样式
    .chart-box {
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, rgba(0, 212, 255, 0.03) 0%, rgba(0, 136, 255, 0.03) 100%);
      border: 2px solid rgba(0, 212, 255, 0.4);
      border-radius: 12px;
      padding: 20px;
      position: relative;
      overflow: hidden;
      box-shadow:
        inset 0 0 30px rgba(0, 212, 255, 0.08),
        0 0 20px rgba(0, 212, 255, 0.15);
      display: flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;

      // 顶部扫描线动画
      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 3px;
        background: linear-gradient(90deg, transparent, #00d4ff, transparent);
        animation: scan 3s linear infinite;
      }

      // 四角装饰
      &::after {
        content: '';
        position: absolute;
        top: 10px;
        left: 10px;
        right: 10px;
        bottom: 10px;
        border: 1px solid rgba(0, 212, 255, 0.2);
        border-radius: 8px;
        pointer-events: none;
      }

      &--map {
        &::before {
          background: linear-gradient(90deg, transparent, rgba(255, 209, 102, 0.85), transparent);
          animation-duration: 4s;
        }
      }

      &--empty {
        background: linear-gradient(135deg, rgba(0, 50, 80, 0.12) 0%, rgba(0, 30, 60, 0.08) 100%);

        .chart {
          opacity: 0;
        }
      }

      .chart {
        width: 100%;
        height: 100%;
        position: relative;
        z-index: 1;
      }
    }
  }
}

// 扫描线动画
@keyframes scan {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}

// 边框流动动画
@keyframes borderFlow {
  0% {
    background-position: 0% 50%;
  }
  100% {
    background-position: 200% 50%;
  }
}

// 响应式布局
@media (max-width: 1600px) {
  .data-dashboard {
    .charts-area {
      grid-template-columns: 1fr;
      grid-template-rows: auto auto auto;
      gap: 15px;
      height: auto;

      .left-section,
      .right-section {
        grid-column: 1;
        grid-row: auto;
        grid-template-rows: auto;
        grid-template-columns: 1fr 1fr;
        gap: 15px;
      }

      .center-section {
        grid-column: 1;
        grid-row: auto;
        min-height: 500px;
      }
    }
  }
}

@media (max-width: 768px) {
  .data-dashboard {
    padding: 10px;

    .header-area {
      flex-direction: column;
      height: auto;
      gap: 10px;

      .left-stats,
      .right-stats {
        gap: 15px;
      }
    }

    .charts-area {
      .left-section,
      .right-section {
        grid-template-columns: 1fr;
      }
    }
  }
}
</style>
