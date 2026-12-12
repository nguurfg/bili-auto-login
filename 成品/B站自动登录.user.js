// ==UserScript==
// @name         B站自动登录 · 多账号轮换
// @namespace    https://github.com/nguurfg/bili-auto-login
// @version      1.1.0
// @description  打开哔哩哔哩自动注入内置账号 Cookie，免扫码直接进入登录态；支持多账号轮换、HttpOnly 冲突自动踢号、失效自动切换、悬浮面板手动换号
// @author       敝帚
// @match        *://*.bilibili.com/*
// @match        *://bilibili.com/*
// @run-at       document-start
// @noframes
// ==/UserScript==

var BZ_ACCOUNTS = [
  {
    "name": "账号1",
    "email": "tr.uonghienmai2385+nc5y2wn@gmail.com",
    "mid": 1802508163,
    "cookie_info": {
      "cookies": [
        {
          "name": "SESSDATA",
          "value": "a2b70987%2C1812626394%2C9506c1c1CjCo6kKSspFPy852FZDEZoJvZ-lOwroS_t1Cdo92b-fHyghukrqYT4LGfCtaUcEbjfkSVnozWW1YRHVRUmZXMGtBOEROMkpzSktBOFM5ZVdqZWxRbzRhQzZfaDJndWc1dTh2amlsUGlJdzNDNy1ERGt3UVRjZWZ0ZmxYYzFTcTdxcVhRYzNiZmlRIIEC",
          "http_only": 1,
          "expires": 1804850394,
          "secure": 0,
          "same_site": 0
        },
        {
          "name": "bili_jct",
          "value": "b430c1c274360dfa87e9bd4c8b681c82",
          "http_only": 0,
          "expires": 1804850394,
          "secure": 0,
          "same_site": 0
        },
        {
          "name": "DedeUserID",
          "value": "1802508163",
          "http_only": 0,
          "expires": 1804850394,
          "secure": 0,
          "same_site": 0
        },
        {
          "name": "DedeUserID__ckMd5",
          "value": "01f3fa71afeee9e9",
          "http_only": 0,
          "expires": 1804850394,
          "secure": 0,
          "same_site": 0
        },
        {
          "name": "sid",
          "value": "53lokjcx",
          "http_only": 0,
          "expires": 1804850394,
          "secure": 0,
          "same_site": 0
        },
        {
          "name": "default_sites",
          "value": "%5B%22CN%22%2C%22OVERSEAS%22%5D",
          "http_only": 0,
          "expires": 1804850394,
          "secure": 0,
          "same_site": 0
        }
      ]
    }
  },
  {
    "name": "账号2",
    "email": "s.t.u.n.n.i.n.gd.f.h@gmail.com",
    "mid": 1186746723,
    "cookie_info": {
      "cookies": [
        {
          "name": "SESSDATA",
          "value": "f3b8a621%2C1812633583%2C838af6c1CjAy-bjxljvDUrV2g2FgMxb2EaqsEdBHkWZHMW3Z21QXPV6u87tG0P8T_YuaW0NA8hwSVkdkbU0yakxpNmU0cER6bnlkellnR1NjVDViY0VxSy1RdjA1ZVo1UFlYNGRMQTZiTDJYbjl2c19oNDRIRmpuUm1qR0VjLVZFZXctb3pxZmpmeFNqcXBnIIEC"
        },
        {
          "name": "bili_jct",
          "value": "62473e8b8d591ad35d6cb6e4affae29d"
        },
        {
          "name": "DedeUserID",
          "value": "1186746723"
        },
        {
          "name": "DedeUserID__ckMd5",
          "value": "ead5da5db4758cba"
        },
        {
          "name": "sid",
          "value": "p07wco8w"
        },
        {
          "name": "default_sites",
          "value": "%5B%22CN%22%2C%22OVERSEAS%22%5D"
        }
      ]
    }
  },
  {
    "name": "账号3",
    "email": "ory.da.mhis.t@gmail.com",
    "mid": 2113352054,
    "cookie_info": {
      "cookies": [
        {
          "name": "SESSDATA",
          "value": "222ddf3e%2C1812633644%2C8cb001c2CjCgj-B3pW6d1ZO9G5DPFlfTFcf0O4q5wfRwCprj5OG99zWjiU8X4H6SzOlB8I4AZAISVnlDR3ctQmdmWWRtRnRSeGY2MThSMVAtV09hbnBzSjBoWXgzVmlqN1JBWDBZaGo1M2ZlZncwSF8zN1V3eENCWlVsSjJnWWFSRkE2RmZydjl6Ym1zbm5nIIEC"
        },
        {
          "name": "bili_jct",
          "value": "764ee6f51a6e30ab9ec2f54635e4956d"
        },
        {
          "name": "DedeUserID",
          "value": "2113352054"
        },
        {
          "name": "DedeUserID__ckMd5",
          "value": "f54350f0219f0f0c"
        },
        {
          "name": "sid",
          "value": "fazovara"
        },
        {
          "name": "default_sites",
          "value": "%5B%22CN%22%2C%22OVERSEAS%22%5D"
        }
      ]
    }
  },
  {
    "name": "账号4",
    "email": "o.ryd.a.m.hist@gmail.com",
    "mid": 1225215194,
    "cookie_info": {
      "cookies": [
        {
          "name": "SESSDATA",
          "value": "3dfd9f89%2C1812633855%2C91ef22c1CjDUAZlFfzb7BKlZJy_50QUKWYf3YVeIJ_uGS9l4hy5UBkC8tSRzdXA4m1SMxRGJQg8SVnZVeFJmcWRzZlloVGFIdi15U0J2X2VxdUJ0ZXBaZmZsU0RzZkl4bDNidXZTZTNKNnZUendUb1h2dnVtYkE1UDZDVXJhU25PRmpJVHlwV2JEMlJmcllRIIEC"
        },
        {
          "name": "bili_jct",
          "value": "f8132bb5b5675c59281971a21ea1b52f"
        },
        {
          "name": "DedeUserID",
          "value": "1225215194"
        },
        {
          "name": "DedeUserID__ckMd5",
          "value": "6c8f6000062e1926"
        },
        {
          "name": "sid",
          "value": "50i23n96"
        },
        {
          "name": "default_sites",
          "value": "%5B%22CN%22%2C%22OVERSEAS%22%5D"
        }
      ]
    }
  },
  {
    "name": "账号5",
    "email": "h.or.m.o.n.al.y.uo@gmail.com",
    "mid": 1716058398,
    "cookie_info": {
      "cookies": [
        {
          "name": "SESSDATA",
          "value": "3b9f4efa%2C1812634266%2Cc347d4c2CjAnN9E-WUR4D6NVyYqjLX9r8yyAEMeQyYpN29WSwa6HY8kqBShollaF6HI2Nu9j2swSVmVQX281SS1nUzMxNm8xVk1SZGVpSmlPV1dXNVU4TzQ1eHZpVnBKaDR6VmY0OWhucjNzaVpjUXZPMnhJaURDamxtTUVfbEtqR0FrMWdISjhrTFpzbGZRIIEC"
        },
        {
          "name": "bili_jct",
          "value": "57fb033ed38cbb9a5070a342444ee5b7"
        },
        {
          "name": "DedeUserID",
          "value": "1716058398"
        },
        {
          "name": "DedeUserID__ckMd5",
          "value": "f7e867a9245d6a0d"
        },
        {
          "name": "sid",
          "value": "7jja77gx"
        },
        {
          "name": "default_sites",
          "value": "%5B%22CN%22%2C%22OVERSEAS%22%5D"
        }
      ]
    }
  },
  {
    "name": "账号6",
    "email": "h.o.r.mon.al.y.u.o@gmail.com",
    "mid": 1861713816,
    "cookie_info": {
      "cookies": [
        {
          "name": "SESSDATA",
          "value": "5e53b812%2C1812634471%2C67295dc2CjB-xifFj3ZssIDGBKc4H8NNocHHb55YmY7b1w1ILU0rPm1z1XtEkojuYKu7ahap-xQSVlRpVGp4bnFkY0RUNi01ZzZnRU5hZmJsc2J6Q09HYW1MUHpCOV9IdEJ4OTdQVXV0dHNKSWk0bVNSamdGeHBINnRlZno0aWJHYi05QkZOZXh3UEdVa1NBIIEC"
        },
        {
          "name": "bili_jct",
          "value": "32b087f1542fac0443970543104bb0b2"
        },
        {
          "name": "DedeUserID",
          "value": "1861713816"
        },
        {
          "name": "DedeUserID__ckMd5",
          "value": "1694a507676cc125"
        },
        {
          "name": "sid",
          "value": "f5hcz611"
        },
        {
          "name": "default_sites",
          "value": "%5B%22CN%22%2C%22OVERSEAS%22%5D"
        }
      ]
    }
  },
  {
    "name": "账号7",
    "email": "ypa.ris.ge.m.e@gmail.com",
    "mid": 1290949448,
    "cookie_info": {
      "cookies": [
        {
          "name": "SESSDATA",
          "value": "19a8cb6c%2C1812634517%2C35c1d3c2CjBWt4CgIz2oRwJ0oH9soTtliqxHaBwQ8zrQ4j4qEckkJ24jannL501TY9FZ200jt-8SVnRoenVEN0dEVmFtNWRUQ0d2MGx3VTFaWnZnTHd4NFlDTUF3bnhnUk5uSFViVTdFUkFSdkhocU9lMjBwSUstMVJObmNoVVNQeDRwcWl0Qy1tUjNLeHVBIIEC"
        },
        {
          "name": "bili_jct",
          "value": "e64af543c8cd4b006257dc75b841447f"
        },
        {
          "name": "DedeUserID",
          "value": "1290949448"
        },
        {
          "name": "DedeUserID__ckMd5",
          "value": "95f4d61e5912b29d"
        },
        {
          "name": "sid",
          "value": "ozqzm3c2"
        },
        {
          "name": "default_sites",
          "value": "%5B%22CN%22%2C%22OVERSEAS%22%5D"
        }
      ]
    }
  },
  {
    "name": "账号8",
    "email": "w.h.it.ey.54.445@gmail.com",
    "mid": 2079483506,
    "cookie_info": {
      "cookies": [
        {
          "name": "SESSDATA",
          "value": "a9d1f3cc%2C1812634609%2Ce9521fc2CjDXf_u5lQ6zE6C3SKeLEAuFdkI14yUekM1c869lY8wO1DX7jU_bHO1I2ZajMpSbnhUSVm5tbnZ1cnNaMDQ0VDlHYjNWaUJsczNETG1iWWJBaXdJOFB6UFNGTUgydnJIaVE4X24xc0o5SVY3T1lySVpaS3NtYmhFaUROS2VYQmt0UjRqcVNpM0NBIIEC"
        },
        {
          "name": "bili_jct",
          "value": "981c2e79be71d19c8fc7c05cdfb6d5f5"
        },
        {
          "name": "DedeUserID",
          "value": "2079483506"
        },
        {
          "name": "DedeUserID__ckMd5",
          "value": "6bcfd95d85f74997"
        },
        {
          "name": "sid",
          "value": "mrnlabdk"
        },
        {
          "name": "default_sites",
          "value": "%5B%22CN%22%2C%22OVERSEAS%22%5D"
        }
      ]
    }
  },
  {
    "name": "账号9",
    "email": "s.tun.ni.ng.d.fh@gmail.com",
    "mid": 1870284889,
    "cookie_info": {
      "cookies": [
        {
          "name": "SESSDATA",
          "value": "eda0a82d%2C1812634641%2Cc6352bc1CjBQ3H6LJgToYlFb9RPXS2NVbD-mitYgIAN_KpfZE3jSCO6x5vIGls_OVlL6aqwSwCkSVmJCTTRWYW1pc0NLZmtMZTJrcmk2Q0pGWURSRTBoeHBSSTdfenVvZTZsMUZmN3pEbjVLZ3JYdkVPYzdNQ3BwMXh3UkF2VjR0NDc4Rjg4aUdONlE3d2ZBIIEC"
        },
        {
          "name": "bili_jct",
          "value": "ae64486c8fca7c226266b18e7599a02a"
        },
        {
          "name": "DedeUserID",
          "value": "1870284889"
        },
        {
          "name": "DedeUserID__ckMd5",
          "value": "026dd23267b98580"
        },
        {
          "name": "sid",
          "value": "pynolyeb"
        },
        {
          "name": "default_sites",
          "value": "%5B%22CN%22%2C%22OVERSEAS%22%5D"
        }
      ]
    }
  },
  {
    "name": "账号10",
    "email": "h.or.m.on.a.l.yuo@gmail.com",
    "mid": 2016817273,
    "cookie_info": {
      "cookies": [
        {
          "name": "SESSDATA",
          "value": "8da61583%2C1812634681%2C0a7708c1CjBYdyfBsKIJWRHrPav1OspOh-joIxMYlBggSoBW59qfBa2cWN-W1kgCOBPXhBA3To4SVk0wWXplTDdvX19yUEExdXp1c1Flb2dwRDdtd1FOczdOSkJQSy10NnYydlFGUE94dmUyYkY4MTVrYzdNWTFkUGp1Y3k5VjgwVXI2d0VZV204OXdsWmxRIIEC"
        },
        {
          "name": "bili_jct",
          "value": "ad5abb59b1cb2ff71950fe02b7b1cd03"
        },
        {
          "name": "DedeUserID",
          "value": "2016817273"
        },
        {
          "name": "DedeUserID__ckMd5",
          "value": "fd45c61c38855ea8"
        },
        {
          "name": "sid",
          "value": "nlmjpn7h"
        },
        {
          "name": "default_sites",
          "value": "%5B%22CN%22%2C%22OVERSEAS%22%5D"
        }
      ]
    }
  },
  {
    "name": "账号11",
    "email": "w.h.i.t.e.y.54.4.4.5@gmail.com",
    "mid": 1742470402,
    "cookie_info": {
      "cookies": [
        {
          "name": "SESSDATA",
          "value": "48aab8db%2C1812634713%2Cc7cc4bc2CjBO9IJHyDlfo2iEXCaBN6PKcf6nSN_5Tyj6dQTI5L8TnfMDj2hginXiQeM3bhXbsUcSVmR5bXdGNlk3Y1R6SDVzbk9teUxfR25xWEY4WnFlek93UVFMcHJXX1VkeGFoWkFpTHN2OGhNQWVOTXpDM3dXNWVzMU51cWpjRDBhTVpSMm0zcjlBeXhBIIEC"
        },
        {
          "name": "bili_jct",
          "value": "4069517a6205973f94914c02bbfbc47b"
        },
        {
          "name": "DedeUserID",
          "value": "1742470402"
        },
        {
          "name": "DedeUserID__ckMd5",
          "value": "3905cf85c1939397"
        },
        {
          "name": "sid",
          "value": "ecy8az51"
        },
        {
          "name": "default_sites",
          "value": "%5B%22CN%22%2C%22OVERSEAS%22%5D"
        }
      ]
    }
  },
  {
    "name": "账号12",
    "email": "w.hi.t.ey544.4.5@gmail.com",
    "mid": 1471325537,
    "cookie_info": {
      "cookies": [
        {
          "name": "SESSDATA",
          "value": "31487738%2C1812634758%2C3c5ff8c1CjCuH6uUVlZyytP3OIky7Tn6P2Ww9zVz2-HNIpTDBRLQcU7lFP47TrdLzr1gFKBjKp4SVnVJNFNwWEZHdmNKeWV2cnFlNy1SY2lVZi0yaUVZeXFRUVNHLTJ4X2N2THJzbi1ZaGFaa1dMbEhVOEZRb0xSMktJbTIzblZOejFaRkVfWTl3d2ZsR3h3IIEC"
        },
        {
          "name": "bili_jct",
          "value": "48fa311ba3b3af8261de27886bc4fddf"
        },
        {
          "name": "DedeUserID",
          "value": "1471325537"
        },
        {
          "name": "DedeUserID__ckMd5",
          "value": "f8691a51430729ca"
        },
        {
          "name": "sid",
          "value": "7eois1ni"
        },
        {
          "name": "default_sites",
          "value": "%5B%22CN%22%2C%22OVERSEAS%22%5D"
        }
      ]
    }
  },
  {
    "name": "账号13",
    "email": "y.p.a.r.i.s.ge.m.e@gmail.com",
    "mid": 1927964211,
    "cookie_info": {
      "cookies": [
        {
          "name": "SESSDATA",
          "value": "f6258b86%2C1812634788%2C80cd7ac2CjC5FoMu4OIH6YNRfEUBM8wLfm5vZtv-ra2aYCVqePeo_6rVH5tq1z7mEv-RSfD8nzwSVjFlejY2ZVJJLWI1bkNwYkZpemcwVVFqNV9vN0N5alFWRlpPSjRCQkRpdzRQbE5DYTA5M200S1VLb0Q3dWEzbjR5RTI4STBNVElSYnZjYTExWi1rSThRIIEC"
        },
        {
          "name": "bili_jct",
          "value": "ade2395b41820818cc246287c5925fcb"
        },
        {
          "name": "DedeUserID",
          "value": "1927964211"
        },
        {
          "name": "DedeUserID__ckMd5",
          "value": "fecfea1563683e32"
        },
        {
          "name": "sid",
          "value": "nkm3vn78"
        },
        {
          "name": "default_sites",
          "value": "%5B%22CN%22%2C%22OVERSEAS%22%5D"
        }
      ]
    }
  },
  {
    "name": "账号14",
    "email": "y.p.ar.i.sge.m.e@gmail.com",
    "mid": 1191539670,
    "cookie_info": {
      "cookies": [
        {
          "name": "SESSDATA",
          "value": "80af6fd4%2C1812634820%2C42aec4c1CjBHRehV5VabvGpWp_SIcWigO9R31NxIT9tJTcd26_DHj-OOOeKeOGXRx-2GXvbA6VkSVjl3VUcyQVF0OGtSWGNKYnVMVGxxMDN6TlJnTXJSc19uU2JicjhGUG5aU2k1VVVzNldHVDloX1ZRNmtrU285XzFIQklYd3M5NEZyOURRUzFzTkQxM3ZnIIEC"
        },
        {
          "name": "bili_jct",
          "value": "ba6a490033ee1fd4582794afc31e58be"
        },
        {
          "name": "DedeUserID",
          "value": "1191539670"
        },
        {
          "name": "DedeUserID__ckMd5",
          "value": "f1ce295fbfcd311b"
        },
        {
          "name": "sid",
          "value": "g5g0nsns"
        },
        {
          "name": "default_sites",
          "value": "%5B%22CN%22%2C%22OVERSEAS%22%5D"
        }
      ]
    }
  },
  {
    "name": "账号15",
    "email": "w.hi.t.e.y5.444.5@gmail.com",
    "mid": 1021019468,
    "cookie_info": {
      "cookies": [
        {
          "name": "SESSDATA",
          "value": "8dc6ce7b%2C1812634871%2Cbc9501c1CjBqWmwCwvoTloknuJ5-K45DBXY942Pma8XL2dJsGxbnw3J9NKwIuUUDt4-5EDN5PdESVlVsZTg3Znd4WUVtVkFkTExtVE1nTFlQRGxEV19wZnI1MWZ0U2c2SEdjZEVKM2N0TEt3V28xX015bndvRV9CbWxFMU1UM1ZfRy01SWZ1cXVUMUVWamlRIIEC"
        },
        {
          "name": "bili_jct",
          "value": "fb18ab2f6b2f9824c55859da25122ab7"
        },
        {
          "name": "DedeUserID",
          "value": "1021019468"
        },
        {
          "name": "DedeUserID__ckMd5",
          "value": "92f081a66599147b"
        },
        {
          "name": "sid",
          "value": "pzypxw6b"
        },
        {
          "name": "default_sites",
          "value": "%5B%22CN%22%2C%22OVERSEAS%22%5D"
        }
      ]
    }
  },
  {
    "name": "账号16",
    "email": "hormon.a.ly.uo@gmail.com",
    "mid": 1622014600,
    "cookie_info": {
      "cookies": [
        {
          "name": "SESSDATA",
          "value": "4b084f12%2C1812634909%2C44ebe3c2CjCvOrR5gLBo4IMVjshlng96AgcGHArmH5_319z8IRAJHs9JCancMGPiENbLhS75mO0SVjFQRmZMMW1wN1owUXB6dExXUUZNU05tSjR5TzFRVUR4S2FCN2NJMWtMQnBET2NhS0Zoa0VHN0VPSVFOSUpJZlhUZ3UyM0czdTN3OXNSWkR2QUtySFlRIIEC"
        },
        {
          "name": "bili_jct",
          "value": "70e136dd4a22bec062d3b11f94d60e78"
        },
        {
          "name": "DedeUserID",
          "value": "1622014600"
        },
        {
          "name": "DedeUserID__ckMd5",
          "value": "4a9da1c84f8aa2fa"
        },
        {
          "name": "sid",
          "value": "mrs1q922"
        },
        {
          "name": "default_sites",
          "value": "%5B%22CN%22%2C%22OVERSEAS%22%5D"
        }
      ]
    }
  },
  {
    "name": "账号17",
    "email": "or.y.d.am.h.i.s.t@gmail.com",
    "mid": 2018508058,
    "cookie_info": {
      "cookies": [
        {
          "name": "SESSDATA",
          "value": "42cb491d%2C1812634957%2Cc6ad74c1CjBJEMnj_e6HNjwifabS-_bMWSCgWdXrXCj2-hHZSTuXQ8r1phZocbLBQpt8j576SPESVlNtR1NrWjBPbGRpWEttTTk3a1F3dTlYRWd5VGRxUnpsdmlsNjV6dEdTelctcm9ZM1I4NE1YdEl4a2VqdlpNZTdvQV9FTkZnbjRxanptVFV1MGNlRjB3IIEC"
        },
        {
          "name": "bili_jct",
          "value": "d4f37169b827b11a2e874c4f847180bb"
        },
        {
          "name": "DedeUserID",
          "value": "2018508058"
        },
        {
          "name": "DedeUserID__ckMd5",
          "value": "fbf6f36354f23e70"
        },
        {
          "name": "sid",
          "value": "oz29iybz"
        },
        {
          "name": "default_sites",
          "value": "%5B%22CN%22%2C%22OVERSEAS%22%5D"
        }
      ]
    }
  },
  {
    "name": "账号18",
    "email": "st.u.nni.n.gd.f.h@gmail.com",
    "mid": 1764598216,
    "cookie_info": {
      "cookies": [
        {
          "name": "SESSDATA",
          "value": "c8eec1c8%2C1812634999%2Caebb1fc2CjBPGH6Nx0CCofmSHl1Bv7D55tZXxn82hDbWjGeF7kQ_l-z5ni3eM8pxkG5bE5iExFMSVl9OX2F2em5xMWJicVR0TEJVWlpJSUxlTklrSWhhTzFWWUpuMlhWZnFDWWk3cEZNMEVodjgwZ3ZQaGcwNXhWVnBqSXBZOTRqX3FLSmxvT0N5MjVqanlnIIEC"
        },
        {
          "name": "bili_jct",
          "value": "4060e3f21a766b4230dc4005d9e381d7"
        },
        {
          "name": "DedeUserID",
          "value": "1764598216"
        },
        {
          "name": "DedeUserID__ckMd5",
          "value": "d3b71206432049bb"
        },
        {
          "name": "sid",
          "value": "7vpdcuf3"
        },
        {
          "name": "default_sites",
          "value": "%5B%22CN%22%2C%22OVERSEAS%22%5D"
        }
      ]
    }
  },
  {
    "name": "账号19",
    "email": "h.o.r.m.onal.y.u.o@gmail.com",
    "mid": 1082842114,
    "cookie_info": {
      "cookies": [
        {
          "name": "SESSDATA",
          "value": "8ba95627%2C1812635039%2Ca160e3c1CjA4GfcaLDFFcEf5r7bbMC5DgStq4NZnexcj5MYm5uXFmus6-RVI5Fy_EvMgE8w2RlISVjNsWndLYm15c2ZjMW9SUnlxMVg3YkxxanJpVFNLUEt0T1htblJCZ3ByaDBtMmlFY3JIWlJISVBoNnpCc25hUUJKTGU4VDV3OUxOUlNvMVE3eW9sOXJnIIEC"
        },
        {
          "name": "bili_jct",
          "value": "7b024aa7918077d0c642f3991106835e"
        },
        {
          "name": "DedeUserID",
          "value": "1082842114"
        },
        {
          "name": "DedeUserID__ckMd5",
          "value": "3d74afb73fcab22a"
        },
        {
          "name": "sid",
          "value": "dw0jxp6g"
        },
        {
          "name": "default_sites",
          "value": "%5B%22CN%22%2C%22OVERSEAS%22%5D"
        }
      ]
    }
  },
  {
    "name": "账号20",
    "email": "ypari.s.geme@gmail.com",
    "mid": 1117360210,
    "cookie_info": {
      "cookies": [
        {
          "name": "SESSDATA",
          "value": "385a583d%2C1812635086%2Cf4e647c2CjAIMjvXBqOs-X4d4q6f4_mzeexVPRXTmcen0E3htmXi8iZUPN6ZJ5DAcpsh1jLEzDASVk5wajBrbW9LZ0lNaDVoOVFqcHU5a1plNG8xY29DYnpqOFV0c0M5N2N2ZzRsX3dnWUpVZGQyN0g5SW8wa2ZTSDRNSDN4VEJLcDBvOWRsRXBUWHhETFRRIIEC"
        },
        {
          "name": "bili_jct",
          "value": "8efe794627566f6cb028bee7f8aad0cc"
        },
        {
          "name": "DedeUserID",
          "value": "1117360210"
        },
        {
          "name": "DedeUserID__ckMd5",
          "value": "7438154046d58dc8"
        },
        {
          "name": "sid",
          "value": "nk9qszq2"
        },
        {
          "name": "default_sites",
          "value": "%5B%22CN%22%2C%22OVERSEAS%22%5D"
        }
      ]
    }
  },
  {
    "name": "账号21",
    "email": "yp.a.r.isgem.e@gmail.com",
    "mid": 1446235706,
    "cookie_info": {
      "cookies": [
        {
          "name": "SESSDATA",
          "value": "46147feb%2C1812635134%2Cd1908cc2CjDiNa1VB9UOz3tamdkT9VmDAJwsD3fklx2u_xwG9Xteo_FhxwMbJm6EDPcHyevenMgSVkpwc21xSnhqWmRNTGVxQW5GanlheUt3YW9MOUQ1b1g4blh1Q1dtRTl3WTZzTUVHd1drU1dFWEl0RUk0RlJNZHMydjJuQUFPOVZqUGxnOWM2eFlkVlR3IIEC"
        },
        {
          "name": "bili_jct",
          "value": "9c9e463f88441993fd7343f6bf11b9f8"
        },
        {
          "name": "DedeUserID",
          "value": "1446235706"
        },
        {
          "name": "DedeUserID__ckMd5",
          "value": "7c676620a37ab925"
        },
        {
          "name": "sid",
          "value": "q9xs5xkb"
        },
        {
          "name": "default_sites",
          "value": "%5B%22CN%22%2C%22OVERSEAS%22%5D"
        }
      ]
    }
  },
  {
    "name": "账号22",
    "email": "h.or.m.o.n.a.ly.uo@gmail.com",
    "mid": 1370714947,
    "cookie_info": {
      "cookies": [
        {
          "name": "SESSDATA",
          "value": "89e56fa0%2C1812635185%2C98c120c2CjAYHRm8CQxmAvfZnqzbpK6drtbmYNndRVvNme-F2A7OwsdplBBXxKqyPhB543AEv-gSVkVGd0NxYzF3OW5ZZG11aDZUU29uWXY4d2xtTUZoeXppbl9mX2dUSEhKZG5VUG9kMEhSYWJ3VTZfMkFtTGw2VVpzOUM4djR1M2lQSlBPNXNfM0dIM2pBIIEC"
        },
        {
          "name": "bili_jct",
          "value": "638ff4a2044ea48b7a666911a1379755"
        },
        {
          "name": "DedeUserID",
          "value": "1370714947"
        },
        {
          "name": "DedeUserID__ckMd5",
          "value": "3deb700e64e87205"
        },
        {
          "name": "sid",
          "value": "pgns7w82"
        },
        {
          "name": "default_sites",
          "value": "%5B%22CN%22%2C%22OVERSEAS%22%5D"
        }
      ]
    }
  },
  {
    "name": "账号23",
    "email": "s.t.u.n.ning.df.h@gmail.com",
    "mid": 1823205026,
    "cookie_info": {
      "cookies": [
        {
          "name": "SESSDATA",
          "value": "fb2a0779%2C1812635213%2C5fa62fc2CjCnmp0EOWgMxhF3yPA1Qt046yL9jp5zwxg5EyLfQk5O9dBUYI9j-AbAVEjezxxMoAcSVmFGcXFES2dta0lveFNmTXVFN3VfR2RZRU03OHY1cFZBZVh4MVJIYXJzTF9fdHdXNU5JN3dtT2xra205dmxqVnN2ODlmeUE5Y25ZanV3ckZoM0EyN1lRIIEC"
        },
        {
          "name": "bili_jct",
          "value": "881fadc423f71f9dbf194cab826560a9"
        },
        {
          "name": "DedeUserID",
          "value": "1823205026"
        },
        {
          "name": "DedeUserID__ckMd5",
          "value": "b9ed8ba6d99334bb"
        },
        {
          "name": "sid",
          "value": "nd7x84bw"
        },
        {
          "name": "default_sites",
          "value": "%5B%22CN%22%2C%22OVERSEAS%22%5D"
        }
      ]
    }
  },
  {
    "name": "账号24",
    "email": "s.t.u.n.nin.gd.fh@gmail.com",
    "mid": 2126720683,
    "cookie_info": {
      "cookies": [
        {
          "name": "SESSDATA",
          "value": "d3ae1084%2C1812635274%2Cdbc280c2CjDf5KTpcvEBp5EbIy0B65kPeaZ35ItkbPbKx6FUX0q81sF4gVN5GP9L22pnAAkxNT0SVlZqZzF0bGYzZ1V6RVpkaWRJZE9HOU9iY0pma1NTUm9uM2t0NXc5X19HSTg1bkZaWENSZUJpZzZtcFZVTTFadVJXbVAtZy1sNE5UbGh0RTJTQUZQaUd3IIEC"
        },
        {
          "name": "bili_jct",
          "value": "d6139cba999053829f00b8c77e04093c"
        },
        {
          "name": "DedeUserID",
          "value": "2126720683"
        },
        {
          "name": "DedeUserID__ckMd5",
          "value": "7586ef6fdc383b3a"
        },
        {
          "name": "sid",
          "value": "n399nrn8"
        },
        {
          "name": "default_sites",
          "value": "%5B%22CN%22%2C%22OVERSEAS%22%5D"
        }
      ]
    }
  },
  {
    "name": "账号25",
    "email": "ho.rm.o.n.a.l.y.u.o@gmail.com",
    "mid": 1572921131,
    "cookie_info": {
      "cookies": [
        {
          "name": "SESSDATA",
          "value": "c6535988%2C1812635327%2Cab540ec2CjCCu1rbV1EiG2f8hlZ2YvRjXr3tCiQ4v-BhB4WTBGE7B_ocORv2wGiPl-VYYkqm6SESVmdaSXlTa0tGYjdvVUlxSEJINGVsLW5uZUpfbWhJRHNYT3ZWRnYyVlRnekZHVWRvYk05SDNQWUM5ajJEMHhTdXZUWGs3TDdQVndmbmNObk1DQ3dHaVF3IIEC"
        },
        {
          "name": "bili_jct",
          "value": "87cdfd52a428a02b6bd50b88755e46eb"
        },
        {
          "name": "DedeUserID",
          "value": "1572921131"
        },
        {
          "name": "DedeUserID__ckMd5",
          "value": "4bcd76433ab598dc"
        },
        {
          "name": "sid",
          "value": "gpk0wiom"
        },
        {
          "name": "default_sites",
          "value": "%5B%22CN%22%2C%22OVERSEAS%22%5D"
        }
      ]
    }
  },
  {
    "name": "账号26",
    "email": "ory.damhi.s.t@gmail.com",
    "mid": 2113150356,
    "cookie_info": {
      "cookies": [
        {
          "name": "SESSDATA",
          "value": "2a54ff0f%2C1812635376%2C35f2acc2CjB2zCNV0hOJ37FjV86FKX91rykRFHy5zhPgBVVJxKkOeL9MyBpMORhcgZewtMnAu4sSVkpvR1l4Z0pjMjBCWXFuWXg3QjFzTWZUc2psc1UtQlRVbDBhcS04YVZmRG9jbXFnVFhBejFJS3I4dmZSakFheDVpS0kwalVmZTRraVo0Q29yYWFMY2xRIIEC"
        },
        {
          "name": "bili_jct",
          "value": "839f9810baa3f02f40ebe3e34040878a"
        },
        {
          "name": "DedeUserID",
          "value": "2113150356"
        },
        {
          "name": "DedeUserID__ckMd5",
          "value": "2c7f64e324230aa8"
        },
        {
          "name": "sid",
          "value": "psid7zj2"
        },
        {
          "name": "default_sites",
          "value": "%5B%22CN%22%2C%22OVERSEAS%22%5D"
        }
      ]
    }
  }
];

(function () {
  'use strict';

  var RAW = (typeof BZ_ACCOUNTS !== 'undefined' && BZ_ACCOUNTS) ? BZ_ACCOUNTS : [];

  var K_IDX = 'bz_al_idx';
  var K_LAST = 'bz_al_last';
  var K_MODE = 'bz_al_mode';
  var K_FIXED = 'bz_al_fixed';
  var K_FORCE = 'bz_al_force';
  var K_KICK = 'bz_al_kick';
  var K_UI = 'bz_al_ui';
  var K_TOAST = 'bz_al_toast';
  var K_EXTRA = 'bz_al_extra';
  var K_GUARD = 'bz_al_guard';
  var S_STAGE = 'bz_al_stage';
  var S_TRIED = 'bz_al_tried';
  var S_CNT = 'bz_al_cnt';
  var S_KICKED = 'bz_al_kicked';
  var TAG = 'bz_al';
  var MAX_TRY = 8;
  var DAY = 86400000;
  var CK = ['SESSDATA', 'bili_jct', 'DedeUserID', 'DedeUserID__ckMd5', 'sid', 'default_sites'];

  function lsGet(k, d) {
    try {
      var v = localStorage.getItem(k);
      return (v === null || v === '') ? d : v;
    } catch (e) { return d; }
  }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function ssGet(k, d) {
    try {
      var v = sessionStorage.getItem(k);
      return (v === null || v === '') ? d : v;
    } catch (e) { return d; }
  }
  function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function ssDel(k) { try { sessionStorage.removeItem(k); } catch (e) {} }

  function ckGet(name) {
    var re = new RegExp('(?:^|;\\s*)' + name.replace(/([.*+?^${}()|\[\]\\])/g, '\\$1') + '=([^;]*)');
    var m = document.cookie.match(re);
    return m ? m[1] : '';
  }

  function ckSet(name, value) {
    var tail = '; expires=' + new Date(Date.now() + 180 * DAY).toUTCString() + '; path=/';
    document.cookie = name + '=' + value + tail + '; domain=.bilibili.com; SameSite=Lax';
  }

  function sameVal(a, b) {
    if (a === b) return true;
    try { return decodeURIComponent(a) === decodeURIComponent(b); } catch (e) { return false; }
  }

  function norm(raw, n) {
    if (!raw || typeof raw !== 'object') return null;
    if (raw.enable === false) return null;
    var o = { name: '', cookies: {}, src: 'file' };
    var i, k;
    if (raw.cookie_info && raw.cookie_info.cookies && raw.cookie_info.cookies.length) {
      var cs = raw.cookie_info.cookies;
      for (i = 0; i < cs.length; i++) {
        if (cs[i] && cs[i].name && cs[i].value !== undefined && cs[i].value !== null) {
          o.cookies[cs[i].name] = String(cs[i].value);
        }
      }
      if (!o.cookies.SESSDATA) return null;
      if (raw.name) o.name = String(raw.name);
      else if (raw.email) o.name = String(raw.email);
      else if (raw.mid) o.name = 'mid ' + raw.mid;
      else o.name = '账号 ' + (n + 1);
      return o;
    }
    for (i = 0; i < CK.length; i++) {
      k = CK[i];
      if (raw[k]) o.cookies[k] = String(raw[k]);
    }
    if (!o.cookies.SESSDATA) return null;
    if (raw.name) o.name = String(raw.name);
    else if (o.cookies.DedeUserID) o.name = 'mid ' + o.cookies.DedeUserID;
    else o.name = '账号 ' + (n + 1);
    return o;
  }

  var POOL = [];

  function rebuildPool() {
    POOL = [];
    var i, a;
    for (i = 0; i < RAW.length; i++) {
      a = norm(RAW[i], i);
      if (a) { a.idx = POOL.length; POOL.push(a); }
    }
    var extra = [];
    try { extra = JSON.parse(lsGet(K_EXTRA, '[]')); } catch (e) { extra = []; }
    if (!extra || extra.length === undefined) extra = [];
    for (i = 0; i < extra.length; i++) {
      a = norm(extra[i], POOL.length);
      if (a) { a.idx = POOL.length; a.src = 'extra'; POOL.push(a); }
    }
  }

  function applyAcc(acc) {
    var i, k, v;
    for (i = 0; i < CK.length; i++) {
      k = CK[i];
      v = acc.cookies[k];
      if (v) ckSet(k, v);
    }
    if (!sameVal(ckGet('SESSDATA'), acc.cookies.SESSDATA)) {
      var tail = '; expires=' + new Date(Date.now() + 180 * DAY).toUTCString() + '; path=/';
      for (i = 0; i < CK.length; i++) {
        k = CK[i];
        v = acc.cookies[k];
        if (v) document.cookie = k + '=' + v + tail;
      }
    }
    return sameVal(ckGet('SESSDATA'), acc.cookies.SESSDATA);
  }

  function pickIdx() {
    var n = POOL.length;
    if (!n) return -1;
    var mode = lsGet(K_MODE, 'random');
    if (mode === 'random') {
      if (n === 1) return 0;
      var last = parseInt(lsGet(K_LAST, '-1'), 10);
      if (isNaN(last) || last < 0 || last >= n) return Math.floor(Math.random() * n);
      var r = Math.floor(Math.random() * (n - 1));
      if (r >= last) r++;
      return r;
    }
    if (mode === 'fixed') {
      var f = parseInt(lsGet(K_FIXED, '0'), 10);
      if (isNaN(f)) f = 0;
      return ((f % n) + n) % n;
    }
    var i = parseInt(lsGet(K_IDX, '0'), 10);
    if (isNaN(i)) i = 0;
    return ((i % n) + n) % n;
  }

  function guardOk() {
    var now = Date.now();
    var o = { t: 0, n: 0 };
    try { o = JSON.parse(lsGet(K_GUARD, '{"t":0,"n":0}')); } catch (e) { o = { t: 0, n: 0 }; }
    if (!o || typeof o.t !== 'number' || typeof o.n !== 'number') o = { t: 0, n: 0 };
    if (now - o.t > 10000) o = { t: now, n: 0 };
    o.n = o.n + 1;
    lsSet(K_GUARD, JSON.stringify(o));
    return o.n <= MAX_TRY;
  }

  function navCheck(cb) {
    var done = false;
    function fin(ok, data) {
      if (done) return;
      done = true;
      cb(ok, data);
    }
    try {
      var x = new XMLHttpRequest();
      x.open('GET', 'https://api.bilibili.com/x/web-interface/nav?t=' + Date.now(), true);
      x.withCredentials = true;
      x.timeout = 8000;
      x.onreadystatechange = function () {
        if (x.readyState !== 4) return;
        if (x.status !== 200) { fin(true, null); return; }
        try {
          var d = JSON.parse(x.responseText);
          fin(!!(d && d.code === 0 && d.data && d.data.isLogin === true), d && d.data);
        } catch (e) { fin(false, null); }
      };
      x.ontimeout = function () { fin(true, null); };
      x.onerror = function () { fin(true, null); };
      x.send();
    } catch (e) { fin(true, null); }
  }

  function forceLogout(jct, cb) {
    if (typeof jct === 'function') { cb = jct; jct = ckGet('bili_jct'); }
    var done = false;
    function fin() { if (done) return; done = true; cb(); }
    if (!jct) { fin(); return; }
    try {
      var x = new XMLHttpRequest();
      x.open('POST', 'https://passport.bilibili.com/login/exit/v2', true);
      x.withCredentials = true;
      x.timeout = 8000;
      x.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
      x.onreadystatechange = function () {
        if (x.readyState === 4) fin();
      };
      x.ontimeout = fin;
      x.onerror = fin;
      x.send('biliCSRF=' + encodeURIComponent(jct));
    } catch (e) { fin(); }
  }

  function reloadPage() {
    try { location.replace(location.href); } catch (e) { location.reload(); }
  }

  function inject() {
    if (!POOL.length) return false;
    if (!guardOk()) return false;

    var cnt = parseInt(ssGet(S_CNT, '0'), 10);
    if (isNaN(cnt)) cnt = 0;
    if (cnt >= MAX_TRY) { ssDel(S_CNT); ssDel(S_TRIED); ssDel(S_STAGE); return false; }

    var tried = [];
    try { tried = JSON.parse(ssGet(S_TRIED, '[]')); } catch (e) { tried = []; }
    if (!tried || tried.length === undefined) tried = [];
    if (tried.length >= POOL.length) { ssDel(S_CNT); ssDel(S_TRIED); ssDel(S_STAGE); return false; }

    var idx = pickIdx();
    if (idx < 0) return false;
    var g = 0;
    while (tried.indexOf(idx) >= 0 && g < POOL.length) {
      idx = (idx + 1) % POOL.length;
      g++;
    }
    if (tried.indexOf(idx) >= 0) return false;

    var acc = POOL[idx];
    var oldJct = ckGet('bili_jct');
    if (!applyAcc(acc)) {
      if (lsGet(K_KICK, '1') === '1' && ssGet(S_KICKED, '') !== '1') {
        ssSet(S_KICKED, '1');
        ssSet(S_STAGE, 'relogin');
        lsSet(K_LAST, String(idx));
        forceLogout(oldJct, function () {
          setTimeout(reloadPage, 300);
        });
        return true;
      }
      toast('Cookie 写入被 HttpOnly 拦截：先在 B 站点一次退出，或在面板关掉踢号后手动清站点数据');
      return false;
    }

    ssDel(S_KICKED);
    document.cookie = TAG + '=1; expires=' + new Date(Date.now() + 180 * DAY).toUTCString() + '; path=/; domain=.bilibili.com';

    tried.push(idx);
    ssSet(S_TRIED, JSON.stringify(tried));
    ssSet(S_CNT, String(cnt + 1));
    ssSet(S_STAGE, 'verify');
    lsSet(K_LAST, String(idx));

    reloadPage();
    return true;
  }

  function verify() {
    var done = false;
    var last = parseInt(lsGet(K_LAST, '0'), 10);
    if (isNaN(last) || last < 0 || last >= POOL.length) last = 0;

    function finish(ok, data) {
      if (done) return;
      done = true;
      if (ok) {
        ssDel(S_TRIED);
        ssDel(S_CNT);
        ssDel(S_STAGE);
        ssDel(S_KICKED);
        if (POOL.length && lsGet(K_MODE, 'random') === 'rotate') {
          lsSet(K_IDX, String((last + 1) % POOL.length));
        }
        if (lsGet(K_TOAST, '1') === '1') {
          toast('已自动登录 · ' + (POOL[last] ? POOL[last].name : ('#' + last)));
        }
        panel();
      } else {
        if (POOL.length) lsSet(K_IDX, String((last + 1) % POOL.length));
        toast('账号 ' + (last + 1) + ' 失效，切换下一个');
        setTimeout(function () { inject(); }, 500);
      }
    }

    navCheck(function (isLogin, data) {
      var ok = isLogin;
      if (ok && POOL[last] && POOL[last].cookies.DedeUserID && data) {
        if (String(data.mid) !== String(POOL[last].cookies.DedeUserID)) ok = false;
      }
      finish(ok, data);
    });
  }

  function toast(msg) {
    if (lsGet(K_TOAST, '1') !== '1') return;
    if (!document.body) return;
    var box = document.createElement('div');
    box.textContent = msg;
    box.style.cssText = 'position:fixed;right:16px;top:16px;z-index:2147483600;padding:8px 14px;background:rgba(0,0,0,.8);color:#fff;font:13px/1.6 system-ui,-apple-system,"PingFang SC",sans-serif;border-radius:8px;pointer-events:none;opacity:1;transition:opacity .4s;max-width:60vw;';
    document.body.appendChild(box);
    setTimeout(function () { box.style.opacity = '0'; }, 2400);
    setTimeout(function () {
      if (box.parentNode) box.parentNode.removeChild(box);
    }, 3000);
  }

  function mkBtn(text, bg, fg) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    b.style.cssText = 'border:0;border-radius:6px;padding:4px 10px;cursor:pointer;font:12px/1.4 system-ui,-apple-system,"PingFang SC",sans-serif;background:' + bg + ';color:' + fg + ';';
    return b;
  }

  function renderCard(card) {
    while (card.firstChild) card.removeChild(card.firstChild);

    var head = document.createElement('div');
    head.style.cssText = 'display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;font-weight:600;font-size:13px;';
    var t = document.createElement('span');
    t.textContent = 'B站账号池 · ' + POOL.length;
    head.appendChild(t);
    var x = mkBtn('×', '#f1f2f3', '#18191c');
    x.onclick = function () { card.style.display = 'none'; };
    head.appendChild(x);
    card.appendChild(head);

    if (!POOL.length) {
      var em = document.createElement('div');
      em.textContent = '账号池为空：编辑 accounts.js 重新打包，或点下方导入粘贴登录 JSON。';
      em.style.cssText = 'color:#9499a0;font-size:12px;padding:8px 0;line-height:1.6;';
      card.appendChild(em);
    }

    var last = parseInt(lsGet(K_LAST, '-1'), 10);

    for (var i = 0; i < POOL.length; i++) {
      var row = document.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;padding:6px 4px;border-bottom:1px solid #f1f2f3;';

      var nm = document.createElement('span');
      nm.textContent = POOL[i].name;
      nm.title = POOL[i].name;
      nm.style.cssText = 'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;' + (i === last ? 'color:#00aeec;font-weight:600;' : '');
      row.appendChild(nm);

      var mid = document.createElement('span');
      mid.textContent = POOL[i].cookies.DedeUserID || '';
      mid.style.cssText = 'color:#9499a0;font-size:11px;margin:0 8px;white-space:nowrap;';
      row.appendChild(mid);

      (function (n) {
        var b = mkBtn('使用', n === last ? '#00aeec' : '#e3e5e7', n === last ? '#fff' : '#18191c');
        b.onclick = function () {
          var oldJct = ckGet('bili_jct');
          lsSet(K_FIXED, String(n));
          lsSet(K_MODE, 'fixed');
          lsSet(K_LAST, String(n));
          ssDel(S_KICKED);
          if (applyAcc(POOL[n])) {
            document.cookie = TAG + '=1; expires=' + new Date(Date.now() + 180 * DAY).toUTCString() + '; path=/; domain=.bilibili.com';
            reloadPage();
          } else if (lsGet(K_KICK, '1') === '1') {
            forceLogout(oldJct, function () {
              ssSet(S_STAGE, 'relogin');
              setTimeout(reloadPage, 300);
            });
          } else {
            toast('写入失败：浏览器里存在 HttpOnly 的 SESSDATA，先退出登录');
          }
        };
        row.appendChild(b);
      })(i);

      card.appendChild(row);
    }

    var bar = document.createElement('div');
    bar.style.cssText = 'display:flex;flex-wrap:wrap;margin-top:10px;';

    (function () {
      var NAMES = { random: '随机', rotate: '轮换', fixed: '固定' };
      var NEXT = { random: 'rotate', rotate: 'fixed', fixed: 'random' };
      var cur = lsGet(K_MODE, 'random');
      var b = mkBtn('模式 ' + (NAMES[cur] || '随机'), '#f1f2f3', '#18191c');
      b.style.marginRight = '6px';
      b.style.marginBottom = '6px';
      b.onclick = function () {
        lsSet(K_MODE, NEXT[cur] || 'random');
        renderCard(card);
      };
      bar.appendChild(b);
    })();

    (function () {
      var b = mkBtn('强制 ' + (lsGet(K_FORCE, '1') === '1' ? '开' : '关'), '#f1f2f3', '#18191c');
      b.style.marginRight = '6px';
      b.style.marginBottom = '6px';
      b.onclick = function () {
        lsSet(K_FORCE, lsGet(K_FORCE, '1') === '1' ? '0' : '1');
        renderCard(card);
      };
      bar.appendChild(b);
    })();

    (function () {
      var b = mkBtn('踢号 ' + (lsGet(K_KICK, '1') === '1' ? '开' : '关'), '#f1f2f3', '#18191c');
      b.style.marginRight = '6px';
      b.style.marginBottom = '6px';
      b.onclick = function () {
        lsSet(K_KICK, lsGet(K_KICK, '1') === '1' ? '0' : '1');
        renderCard(card);
      };
      bar.appendChild(b);
    })();

    (function () {
      var b = mkBtn('导入', '#00aeec', '#fff');
      b.style.marginRight = '6px';
      b.style.marginBottom = '6px';
      b.onclick = function () {
        var txt = window.prompt('粘贴登录返回的 JSON（完整对象或数组，可多行）');
        if (!txt) return;
        var n = importJSON(txt);
        toast(n ? ('导入 ' + n + ' 个账号') : '没解析出账号');
        renderCard(card);
      };
      bar.appendChild(b);
    })();

    (function () {
      var b = mkBtn('退出', '#f1f2f3', '#18191c');
      b.style.marginBottom = '6px';
      b.onclick = function () {
        clearCookies();
        toast('已清除注入的 Cookie');
      };
      bar.appendChild(b);
    })();

    card.appendChild(bar);

    var tip = document.createElement('div');
    tip.textContent = '控制台：BZLogin.list() / use(n) / mode() / force() / kick()';
    tip.style.cssText = 'margin-top:8px;color:#9499a0;font-size:11px;line-height:1.5;word-break:break-all;';
    card.appendChild(tip);
  }

  function panel() {
    if (lsGet(K_UI, '1') !== '1') return;
    if (document.getElementById('bz-al-wrap')) return;
    if (!document.body) return;

    var wrap = document.createElement('div');
    wrap.id = 'bz-al-wrap';
    wrap.style.cssText = 'position:fixed;left:12px;bottom:120px;z-index:2147483000;';

    var btn = document.createElement('div');
    btn.textContent = '号';
    btn.style.cssText = 'width:40px;height:40px;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;text-align:center;cursor:pointer;user-select:none;font:14px/40px system-ui,-apple-system,"PingFang SC",sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.35);';
    wrap.appendChild(btn);

    var card = document.createElement('div');
    card.style.cssText = 'position:absolute;left:48px;bottom:0;width:288px;max-height:70vh;overflow:auto;background:#fff;color:#18191c;border-radius:10px;box-shadow:0 8px 28px rgba(0,0,0,.28);padding:10px;box-sizing:border-box;';
    card.style.display = 'none';
    wrap.appendChild(card);

    btn.onclick = function () {
      if (card.style.display === 'none') {
        renderCard(card);
        card.style.display = 'block';
      } else {
        card.style.display = 'none';
      }
    };

    document.body.appendChild(wrap);
  }

  function clearCookies() {
    var dead = 'Thu, 01 Jan 1970 00:00:00 GMT';
    for (var i = 0; i < CK.length; i++) {
      document.cookie = CK[i] + '=; expires=' + dead + '; path=/; domain=.bilibili.com';
      document.cookie = CK[i] + '=; expires=' + dead + '; path=/';
    }
    document.cookie = TAG + '=; expires=' + dead + '; path=/; domain=.bilibili.com';
    document.cookie = TAG + '=; expires=' + dead + '; path=/';
  }

  function importJSON(txt) {
    var t = String(txt || '').replace(/^\s+|\s+$/g, '');
    if (!t) return 0;
    var arr = [];
    try {
      var one = JSON.parse(t);
      if (one && typeof one === 'object') arr = (one.length !== undefined) ? one : [one];
    } catch (e) {
      var lines = t.split(/\n+/);
      for (var i = 0; i < lines.length; i++) {
        var L = lines[i].replace(/^\s+|\s+$/g, '');
        if (!L) continue;
        try {
          var o = JSON.parse(L);
          if (o && typeof o === 'object') arr.push(o);
        } catch (e2) {}
      }
    }
    if (!arr.length) return 0;
    var extra = [];
    try { extra = JSON.parse(lsGet(K_EXTRA, '[]')); } catch (e) { extra = []; }
    if (!extra || extra.length === undefined) extra = [];
    var added = 0;
    for (var j = 0; j < arr.length; j++) {
      if (norm(arr[j], 0)) {
        extra.push(arr[j]);
        added++;
      }
    }
    if (added) lsSet(K_EXTRA, JSON.stringify(extra));
    rebuildPool();
    return added;
  }

  function onReady(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn, false);
    } else {
      setTimeout(fn, 0);
    }
  }

  function boot() {
    if (window.top !== window.self) return;
    var h = location.hostname;
    if (!/(^|\.)bilibili\.com$/.test(h)) return;
    if (/^(api|app|grpc|data|s1|i0|i1|i2|t1|t2)\./.test(h)) return;

    rebuildPool();

    if (!POOL.length) { onReady(panel); return; }

    var stage = ssGet(S_STAGE, '');

    if (stage === 'relogin') {
      ssDel(S_STAGE);
      ssDel(S_TRIED);
      inject();
      return;
    }

    if (stage === 'verify') {
      ssDel(S_STAGE);
      onReady(function () { setTimeout(verify, 700); });
      return;
    }

    var force = lsGet(K_FORCE, '1') === '1';
    var has = !!ckGet('SESSDATA');
    var ours = ckGet(TAG) === '1';

    if (!force && has && !ours) { onReady(panel); return; }

    if (!force && !has) {
      onReady(function () {
        navCheck(function (isLogin) {
          if (isLogin) { panel(); return; }
          inject();
        });
      });
      return;
    }

    if (inject()) return;
    onReady(panel);
  }

  try {
    window.BZLogin = {
      list: function () {
        var r = [];
        for (var i = 0; i < POOL.length; i++) {
          r.push({ idx: i, name: POOL[i].name, mid: POOL[i].cookies.DedeUserID || '', src: POOL[i].src });
        }
        return r;
      },
      use: function (n) {
        n = parseInt(n, 10);
        if (isNaN(n) || n < 0 || n >= POOL.length) return false;
        var oldJct = ckGet('bili_jct');
        lsSet(K_FIXED, String(n));
        lsSet(K_MODE, 'fixed');
        lsSet(K_LAST, String(n));
        ssDel(S_KICKED);
        if (!applyAcc(POOL[n])) {
          if (lsGet(K_KICK, '1') !== '1') return false;
          forceLogout(oldJct, function () {
            ssSet(S_STAGE, 'relogin');
            setTimeout(reloadPage, 300);
          });
          return true;
        }
        document.cookie = TAG + '=1; expires=' + new Date(Date.now() + 180 * DAY).toUTCString() + '; path=/; domain=.bilibili.com';
        reloadPage();
        return true;
      },
      next: function () {
        var n = POOL.length;
        if (!n) return false;
        var cur = parseInt(lsGet(K_LAST, '0'), 10);
        if (isNaN(cur)) cur = 0;
        return this.use((cur + 1) % n);
      },
      mode: function (m) {
        if (m === undefined) return lsGet(K_MODE, 'random');
        lsSet(K_MODE, String(m));
        return String(m);
      },
      force: function (v) {
        if (v === undefined) return lsGet(K_FORCE, '1') === '1';
        lsSet(K_FORCE, v ? '1' : '0');
        return !!v;
      },
      kick: function (v) {
        if (v === undefined) return lsGet(K_KICK, '1') === '1';
        lsSet(K_KICK, v ? '1' : '0');
        return !!v;
      },
      ui: function (v) {
        if (v === undefined) return lsGet(K_UI, '1') === '1';
        lsSet(K_UI, v ? '1' : '0');
        return !!v;
      },
      toast: function (v) {
        if (v === undefined) return lsGet(K_TOAST, '1') === '1';
        lsSet(K_TOAST, v ? '1' : '0');
        return !!v;
      },
      importJSON: importJSON,
      clear: clearCookies,
      panel: panel,
      logout: function () {
        forceLogout(function () { toast('已调用退出接口'); });
        return true;
      },
      reload: reloadPage,
      pool: function () { return POOL; },
      version: '1.1.0'
    };
  } catch (e) {}

  boot();
})();

