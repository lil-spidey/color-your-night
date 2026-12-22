import sys, dmgbuild
from pathlib import Path
root=Path(sys.argv[1]).resolve()
locations={'月行水上.saver':(156,277),'月行水上.app':(403,277),'Applications':(659,277),'安装与卸载.pdf':(683,430)}
dmgbuild.build_dmg(sys.argv[2],'月行水上',settings=dict(
    files=[str(root/name) for name in locations if name!='Applications'],
    symlinks={'Applications':'/Applications'},icon_locations=locations,
    background=str(root/'layout.png'),window_rect=((130,100),(800,510)),
    icon=str(root/'月行水上.app/Contents/Resources/Moon.icns'),
    icon_size=72,text_size=13,format='UDZO',size='32M'))
