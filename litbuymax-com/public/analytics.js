if(['litbuymax.com','www.litbuymax.com'].includes(location.hostname)){
 const id='G-LTRWVGCQQQ'
 const tag=document.createElement('script')
 tag.async=true
 tag.src='https://www.googletagmanager.com/gtag/js?id='+id
 window.dataLayer=window.dataLayer||[]
 function gtag(){window.dataLayer.push(arguments)}
 gtag('js',new Date())
 gtag('config',id,{page_location:location.origin+location.pathname,allow_google_signals:false,allow_ad_personalization_signals:false})
 document.head.append(tag)
}
