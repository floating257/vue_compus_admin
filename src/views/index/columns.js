case 'www.pixiv.net':
      {
        let imgList = [];
        options = {
          name: 'pixiv',
          getImgList: () => imgList,
          SPA: {
            async isMangaPage() {
              const id = Number(location.pathname.split('/')[2]);
              if (!id || !location.pathname.startsWith('/artworks/')) {
                imgList.length = 0;
                return false;
              }
              const res = await main.request(`/ajax/illust/${id}/pages`, {
                responseType: 'json'
              });
              imgList = res.response.body.map(e => e.urls.original);
              return imgList.length > 1;
            }
          },
          initOptions: {
            autoShow: false,
            defaultOption: {
              pageNum: 1
            }
          }
        };
        break;
      }


      