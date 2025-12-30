<script setup lang="ts">
import { RouterView } from 'vue-router';
import Slider from './Slider.vue';

</script>

<template>
  <div class="common-layout">
      <div class="header"
       style="background-color: aquamarine;"
      >
      </div>
      <div class="container">
        <div
          class="menu"
        >
          <Slider />
        </div>
        <div 
          class="content"
        >
          <router-view />
      </div>
    </div>
  </div>
</template>


<style lang="less" scoped>
 .common-layout{
  height: 100vh;
  display: flex;
  flex-direction: column;
  .header {
    height: 60px;
  }
  
  .container{
    height: calc(100vh-60px);
    display: flex;
    // background-color: cadetblue;
    flex: 1;
    
   .menu{
    width: 200px;
    background-color: rgba(81, 163, 230, 0.801);

   }

   .content{
    flex: 1;
    // background-color: palegreen;
    padding: 20px;
   }

  }


 }

</style>
