#import <ScreenSaver/ScreenSaver.h>
#import <WebKit/WebKit.h>

@interface WKWebView (ScreenSaverVisibility)
- (void)_setWindowOcclusionDetectionEnabled:(BOOL)enabled;
@end

@interface MoonSaverView : ScreenSaverView <WKNavigationDelegate>
@property (nonatomic, strong) WKWebView *clockView;
@property (nonatomic, strong) NSTimer *fallbackTimer;
@property (nonatomic) BOOL showsFallbackClock;
@end

static NSColor *Color(NSUInteger rgb) {
    return [NSColor colorWithSRGBRed:((rgb >> 16) & 255) / 255.0
                             green:((rgb >> 8) & 255) / 255.0
                              blue:(rgb & 255) / 255.0 alpha:1];
}

static void DrawText(NSString *text, NSRect frame, NSFont *font, NSColor *color) {
    NSDictionary *attributes = @{NSFontAttributeName: font, NSForegroundColorAttributeName: color};
    NSSize size = [text sizeWithAttributes:attributes];
    [text drawAtPoint:NSMakePoint(NSMidX(frame) - size.width / 2, NSMidY(frame) - size.height / 2)
       withAttributes:attributes];
}

static BOOL SnapshotHasClock(NSImage *image) {
    if (!image) return NO;
    CGImageRef pixels = [image CGImageForProposedRect:NULL context:nil hints:nil];
    if (!pixels) return NO;
    unsigned char sample[48 * 32 * 4] = {0};
    CGColorSpaceRef space = CGColorSpaceCreateDeviceRGB();
    CGContextRef context = CGBitmapContextCreate(sample, 48, 32, 8, 48 * 4, space, (CGBitmapInfo)kCGImageAlphaPremultipliedLast);
    CGColorSpaceRelease(space);
    if (!context) return NO;
    CGContextDrawImage(context, CGRectMake(0, 0, 48, 32), pixels);
    CGContextRelease(context);
    NSUInteger dark = 0, light = 0;
    for (NSUInteger i = 0; i < sizeof(sample); i += 4) {
        if (sample[i + 3] < 230) continue;
        if (sample[i] < 105 && sample[i + 1] < 120 && sample[i + 2] < 160) dark++;
        if (sample[i] > 160 && sample[i + 1] > 135) light++;
    }
    return dark > 768 && light > 12;
}

@implementation MoonSaverView

- (instancetype)initWithFrame:(NSRect)frame isPreview:(BOOL)preview {
    self = [super initWithFrame:frame isPreview:preview];
    if (self) self.animationTimeInterval = 1;
    return self;
}

- (BOOL)isFlipped { return YES; }

- (void)drawRect:(NSRect)dirtyRect {
    NSDateComponents *now = [NSCalendar.currentCalendar components:NSCalendarUnitMonth | NSCalendarUnitDay |
        NSCalendarUnitHour | NSCalendarUnitMinute | NSCalendarUnitWeekday fromDate:NSDate.date];
    NSInteger minute = now.hour * 60 + now.minute;
    BOOL darkHour = minute < 360;
    NSColor *paper = Color(darkHour ? 0xdeebd9 : 0xf1eedd);
    NSColor *accent = Color(darkHour ? 0x91edc5 : 0x8adfff);
    NSGradient *background = [[NSGradient alloc] initWithStartingColor:Color(darkHour ? 0x193834 : 0x1e2a53)
        endingColor:Color(darkHour ? 0x061514 : 0x080d21)];
    [background drawInRect:self.bounds angle:132];
    if (!self.showsFallbackClock) return;

    CGFloat width = NSWidth(self.bounds), height = NSHeight(self.bounds);
    CGFloat size = MAX(8, MIN(width * .22, height * .42));
    NSFont *digits = [NSFont fontWithName:@"AvenirNextCondensed-Heavy" size:size]
        ?: [NSFont monospacedDigitSystemFontOfSize:size weight:NSFontWeightHeavy];
    NSString *time = [NSString stringWithFormat:@"%02ld:%02ld", (long)now.hour, (long)now.minute];
    DrawText(time, NSMakeRect(0, height * .36, width, height * .37), digits, paper);

    NSArray<NSString *> *weekdays = @[@"日", @"一", @"二", @"三", @"四", @"五", @"六"];
    NSArray<NSString *> *periods = @[@"影时间", @"早晨", @"白天", @"午休", @"白天", @"放学后", @"夜晚"];
    const NSInteger changes[] = {0, 360, 500, 755, 805, 960, 1140};
    NSUInteger period = 0;
    for (NSUInteger index = 1; index < periods.count; index++) {
        if (minute >= changes[index]) period = index;
    }
    NSString *date = [NSString stringWithFormat:@"%02ld / %02ld   %@   %@",
        (long)now.month, (long)now.day, weekdays[now.weekday - 1], periods[period]];
    NSFont *label = [NSFont systemFontOfSize:MAX(8, size * .14) weight:NSFontWeightBold];
    DrawText(date, NSMakeRect(0, height * .24, width, height * .12), label, accent);
}

- (void)animateOneFrame {
    if (self.showsFallbackClock) [self setNeedsDisplay:YES];
}

- (void)startAnimation {
    [super startAnimation];
    if (self.clockView) return;
    self.showsFallbackClock = NO;
    [self setNeedsDisplay:YES];

    NSBundle *bundle = [NSBundle bundleForClass:MoonSaverView.class];
    NSURL *page = [bundle URLForResource:@"clock" withExtension:@"html"];
    NSError *error = nil;
    NSString *html = page ? [NSString stringWithContentsOfURL:page encoding:NSUTF8StringEncoding error:&error] : nil;
    if (!html.length) {
        NSLog(@"[MoonSaver] Embedded page unavailable: %@", error);
        self.showsFallbackClock = YES;
        [self setNeedsDisplay:YES];
        return;
    }

    WKWebViewConfiguration *configuration = [[WKWebViewConfiguration alloc] init];
    configuration.websiteDataStore = WKWebsiteDataStore.nonPersistentDataStore;
    WKWebView *view = [[WKWebView alloc] initWithFrame:self.bounds configuration:configuration];
    view.autoresizingMask = NSViewWidthSizable | NSViewHeightSizable;
    view.navigationDelegate = self;
    view.underPageBackgroundColor = Color(0x10152f);
    view.alphaValue = .01;
    // The screensaver host can report its window as occluded while displaying it.
    if ([view respondsToSelector:@selector(_setWindowOcclusionDetectionEnabled:)]) {
        [view _setWindowOcclusionDetectionEnabled:NO];
    }
    [self addSubview:view];
    self.clockView = view;
    [view loadHTMLString:html baseURL:nil];
    __weak MoonSaverView *weakSelf = self;
    self.fallbackTimer = [NSTimer scheduledTimerWithTimeInterval:2 repeats:NO block:^(NSTimer *timer) {
        MoonSaverView *saver = weakSelf;
        saver.fallbackTimer = nil;
        saver.showsFallbackClock = YES;
        [saver setNeedsDisplay:YES];
        NSLog(@"[MoonSaver] Web clock startup timed out; showing native time.");
    }];
    NSLog(@"[MoonSaver] Loading clock on a dark background, isPreview=%d", self.isPreview);
}

- (void)webView:(WKWebView *)view didFinishNavigation:(WKNavigation *)navigation {
    [view evaluateJavaScript:@"document.querySelector('#accessible-time')?.textContent" completionHandler:^(id value, NSError *error) {
        if (self.clockView != view || error || ![value isKindOfClass:NSString.class] || [value length] != 5) return;
        WKSnapshotConfiguration *config = [[WKSnapshotConfiguration alloc] init];
        config.snapshotWidth = @192;
        [view takeSnapshotWithConfiguration:config completionHandler:^(NSImage *image, NSError *snapshotError) {
            if (self.clockView != view) return;
            if (!SnapshotHasClock(image)) {
                NSLog(@"[MoonSaver] Keeping native clock: web surface unavailable (%@)", snapshotError);
                return;
            }
            [self.fallbackTimer invalidate];
            self.fallbackTimer = nil;
            self.showsFallbackClock = NO;
            view.alphaValue = 1;
            NSLog(@"[MoonSaver] Web clock visible, isPreview=%d", self.isPreview);
        }];
    }];
}

- (void)webViewWebContentProcessDidTerminate:(WKWebView *)view {
    if (self.clockView != view) return;
    view.alphaValue = .01;
    [self.fallbackTimer invalidate];
    self.fallbackTimer = nil;
    self.showsFallbackClock = YES;
    [self setNeedsDisplay:YES];
}

- (NSView *)hitTest:(NSPoint)point {
    return [super hitTest:point] ? self : nil;
}

- (void)stopAnimation {
    [super stopAnimation];
    [self.fallbackTimer invalidate];
    self.fallbackTimer = nil;
    self.clockView.navigationDelegate = nil;
    [self.clockView stopLoading];
    [self.clockView removeFromSuperview];
    self.clockView = nil;
    self.showsFallbackClock = NO;
}

@end
