fx_version "cerulean"
game "gta5"

title "Los Santos Letters"
description "A custom app for the YSeries Phones."
author "Xandrice / Cursor"

version '1.0.0'

shared_script "config.lua"

client_script "client.lua"


files {
    "ui/dist/**/*",
}

ui_page "ui/dist/index.html"
--ui_page "http://localhost:3000"
